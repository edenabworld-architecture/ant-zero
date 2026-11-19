#!/usr/bin/env python3
"""Unit tests for B1 art evidence validator. No runtime game modifications."""
import hashlib
import json
from pathlib import Path
import struct
import tempfile
import unittest
import zlib
from b1_art_preflight import check_contract, png_info, sha256


def save_png(path: Path, w: int, h: int, rgba: bytes, filt: int=0):
    assert len(rgba) == w * h * 4
    def chunk(kind, payload):
        return struct.pack('>I', len(payload)) + kind + payload + struct.pack('>I', zlib.crc32(kind + payload) & 0xffffffff)
    raw = bytearray()
    for y in range(h):
        row = rgba[y*w*4:(y+1)*w*4]
        raw.append(filt)
        if filt == 0:
            raw.extend(row)
        elif filt == 1:
            for i, c in enumerate(row):
                raw.append((c-(row[i-4] if i>=4 else 0)) & 255)
        elif filt == 2:
            prev = rgba[(y-1)*w*4:y*w*4] if y else bytes(w*4)
            for i, c in enumerate(row):
                raw.append((c-prev[i]) & 255)
        else:
            raise ValueError(filt)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+
                     chunk(b'IDAT',zlib.compress(bytes(raw)))+chunk(b'IEND',b''))


class TestImageDecoder(unittest.TestCase):
    def test_decode_filters(self):
        rgba = bytes((i*5 & 255 for i in range(4*6*4)))
        with tempfile.TemporaryDirectory() as d:
            for filt in (0,1,2):
                p=Path(d)/f'{filt}.png'
                save_png(p,6,4,rgba,filt)
                obj=png_info(p,pixels=True)
                self.assertEqual(obj['rgba'],rgba)
                self.assertEqual(obj['color_type'],6)
                self.assertEqual((obj['width'],obj['height']),(6,4))

    def test_detect_corrupt_signature(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'x.png'; p.write_bytes(b'x'*50)
            with self.assertRaisesRegex(ValueError,'signature'):
                png_info(p)

    def test_detect_bad_crc(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'x.png'; save_png(p,1,1,b'\xff\x00\x00\xff')
            data=bytearray(p.read_bytes()); data[30] ^= 1; p.write_bytes(data)
            with self.assertRaisesRegex(ValueError,'CRC'):
                png_info(p)

    def test_detect_truncated_file(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'x.png'; save_png(p,1,1,b'\xff\x00\x00\xff')
            p.write_bytes(p.read_bytes()[:23])
            with self.assertRaises(ValueError):
                png_info(p)

    def test_hash_streaming(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'x.bin'; data=b'abcdef'*16384; p.write_bytes(data)
            self.assertEqual(sha256(p),hashlib.sha256(data).hexdigest())


class TestApprovalSafeguards(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        (self.root/'production/gates').mkdir(parents=True)
        (self.root/'docs/hub').mkdir(parents=True)
        self.approvals={'stages':{'B0':{'status':'APPROVED'},'B1':{'status':'PENDING'}}}
        self.adr={'ADR-001':{'status':'PROPOSED'}}
        self.rgba=bytes([31,40,60,255])*(1280*720)
        save_png(self.root/'docs/hub/expedition.png',1280,720,self.rgba)
        save_png(self.root/'docs/hub/rejected.png',1280,720,self.rgba)
        self.manifest={'reference_lock':{
            n:{'path':f'docs/hub/{name}.png',
               'sha256':sha256(self.root/f'docs/hub/{name}.png')}
            for n,name in (('expedition','expedition'),('rejected_hub','rejected'))},
            'artwork':{'authoring_method':'claude-code-locked-pixel','layers':{}}}
        self.write()

    def tearDown(self):self.tmp.cleanup()

    def write(self):
        (self.root/'production/gates/approvals.json').write_text(json.dumps(self.approvals))
        (self.root/'production/gates/adr_status.json').write_text(json.dumps(self.adr))

    def test_b0_only_does_not_approve_b1(self):
        result=check_contract(self.root,self.manifest,full=True)
        self.assertEqual(result['status'],'BLOCKED')
        self.assertIn('ADR-001',str(result['requirements_not_met']))
        self.assertEqual(result['b1'],'PENDING')

    def test_reference_lock_detects_tamper(self):
        p=self.root/'docs/hub/expedition.png'
        save_png(p,1280,720,bytes([32,40,60,255])*(1280*720))
        result=check_contract(self.root,self.manifest,full=False)
        self.assertEqual(result['status'],'REFERENCE_LOCK_FAILED')

    def test_approval_requires_explicit_evidence(self):
        self.adr['ADR-001']={'status':'APPROVED','selected_option':'A','decision_evidence':'nonexistent.txt'}
        self.write()
        result=check_contract(self.root,self.manifest,full=True)
        self.assertIn('ADR-001',str(result['requirements_not_met']))

    def test_option_only_does_not_approve(self):
        self.adr['ADR-001']={'status':'PROPOSED','selected_option':'A','decision_evidence':'nonexistent.txt'}
        self.write()
        result=check_contract(self.root,self.manifest,full=True)
        self.assertIn('ADR-001',str(result['requirements_not_met']))

    def test_explicit_adr_evidence_recognized_but_not_art_approval(self):
        (self.root/'user_confirmation.txt').write_text('simulated test fixture not an actual approval')
        self.adr['ADR-001']={'status':'APPROVED','selected_option':'A','decision_evidence':'user_confirmation.txt'}
        self.write()
        result=check_contract(self.root,self.manifest,full=True)
        self.assertFalse(any(x.startswith('ADR-001') for x in result['requirements_not_met']))
        self.assertEqual(result['status'],'BLOCKED')

    def test_b0_rejection_blocks(self):
        self.approvals['stages']['B0']['status']='PENDING';self.write()
        result=check_contract(self.root,self.manifest,full=True)
        self.assertIn('B0:',str(result['requirements_not_met']))

    def test_missing_reference_blocks(self):
        (self.root/'docs/hub/rejected.png').unlink()
        result=check_contract(self.root,self.manifest,full=False)
        self.assertEqual(result['status'],'REFERENCE_LOCK_FAILED')

    def test_no_b1_art_is_not_approved(self):
        result=check_contract(self.root,self.manifest,full=True)
        self.assertIn('ART PREVIEW:',str(result['requirements_not_met']))
        self.assertIn('ART SOURCE:',str(result['requirements_not_met']))


if __name__=='__main__':unittest.main(verbosity=2)
