#!/usr/bin/env python3
"""Run ANT//ZERO locally with relative sprite URLs and browser-save origin."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, webbrowser, mimetypes
mimetypes.add_type('image/webp', '.webp')

ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
PORT=8765
URL=f'http://127.0.0.1:{PORT}/PLAY_ANT_ZERO_R03R04_REBUILD.html?release=30.66'

class Handler(SimpleHTTPRequestHandler):
  def do_GET(self):
    if self.path.split('?',1)[0]=='/__az_build.json':
      content=b'{"name":"ANT_ZERO","version":"30.66","port":8765}'
      self.send_response(200)
      self.send_header('Content-Type','application/json; charset=utf-8')
      self.send_header('Cache-Control','no-store')
      self.send_header('Content-Length',str(len(content)))
      self.end_headers()
      self.wfile.write(content)
      return
    super().do_GET()
  def log_message(self,fmt,*args):
    if '/assets/player/' not in str(args):super().log_message(fmt,*args)

if __name__=='__main__':
  try:
    with ThreadingHTTPServer(('127.0.0.1',PORT),Handler) as s:
      print('\nANT//ZERO v30.66 — R03/R04 REBUILD REVIEW CANDIDATE')
      print('Opened:',URL)
      print('To exit: CTRL+C. Keep this window open during play.')
      webbrowser.open(URL)
      s.serve_forever()
  except OSError as e:
    print('ANT ZERO v30.66 cannot start: previous game server may still own port 8765. Close old game command windows before retrying:',e)
    raise
