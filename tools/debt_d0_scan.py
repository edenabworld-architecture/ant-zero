#!/usr/bin/env python3
"""ANT//ZERO D0 read-only static audit of a supplied runnable ZIP.

Provides reproducible counts; never modifies its input, never deletes modules.
No third-party dependencies. Run: python debt_d0_scan.py input.zip output_dir
"""
import csv, hashlib, json, re, sys, time, zipfile
from collections import Counter, defaultdict
from pathlib import Path
from html.parser import HTMLParser

SRC_TAG = re.compile(r'<script\b([^>]*)>(.*?)</script\s*>', re.I | re.S)
SRC_ATTR = re.compile(r'\bsrc\s*=\s*([\'\"])(.*?)\1', re.I|re.S)
PROTO = re.compile(r'(?<![\w$])([A-Za-z_$][\w$]*)\s*\.\s*prototype\s*\.\s*([A-Za-z_$][\w$]*)\s*=(?!=|>)')
WINDOW = re.compile(r'(?<![\w$])window\s*\.\s*([A-Za-z_$][\w$]*)\s*=(?!=|>)')
GLOBAL_THIS = re.compile(r'(?<![\w$])globalThis\s*\.\s*([A-Za-z_$][\w$]*)\s*=(?!=|>)')

# Strip comments and strings while keeping exactly the original offsets/line numbers.
# JS template literals and regex literals are conservative; the audit remains static, not an AST proof.
def mask_js(text):
    out=list(text); i=0; n=len(text);state='code'
    def erase(j):
        if out[j]!='\n': out[j]=' '
    while i<n:
        c=text[i]; nxt=text[i+1] if i+1<n else ''
        if state=='code':
            if c=='/' and nxt=='/': erase(i);erase(i+1);state='line';i+=2;continue
            if c=='/' and nxt=='*': erase(i);erase(i+1);state='block';i+=2;continue
            if c=="'":erase(i);state='single';i+=1;continue
            if c=='"':erase(i);state='double';i+=1;continue
            if c=='`':erase(i);state='template';i+=1;continue
            i+=1;continue
        if state=='line':
            if c=='\n':state='code'
            else:erase(i)
            i+=1;continue
        if state=='block':
            if c=='*' and nxt=='/':erase(i);erase(i+1);state='code';i+=2;continue
            erase(i);i+=1;continue
        if c=='\\' and i+1<n:
            erase(i);erase(i+1);i+=2;continue
        if state=='single' and c=="'":erase(i);state='code';i+=1;continue
        if state=='double' and c=='"':erase(i);state='code';i+=1;continue
        if state=='template' and c=='`':erase(i);state='code';i+=1;continue
        erase(i);i+=1
    return ''.join(out)

def write_csv(path,headers,rows):
    with open(path,'w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f);writer.writerow(headers);writer.writerows(rows)

def sha256_file(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for chunk in iter(lambda:f.read(4*1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def main(zip_path,out):
    t0=time.perf_counter();zip_path=Path(zip_path);out=Path(out);out.mkdir(parents=True,exist_ok=True)
    archive_sha=sha256_file(zip_path)
    with zipfile.ZipFile(zip_path) as z:
        names=z.namelist(); root=names[0].split('/')[0]+'/'
        html_key=root+'PLAY_ANT_ZERO_DIRECTIONAL.html'
        html=z.read(html_key).decode('utf-8-sig','replace')
        loaded=[]; inline=[]; script_order=[]
        for i,m in enumerate(SRC_TAG.finditer(html)):
            attrs,body=m.groups(); src=SRC_ATTR.search(attrs)
            if src:
                src_name=src.group(2).replace('\\','/')
                loaded.append(src_name)
                script_order.append(('EXTERNAL',src_name,'',0))
            elif body.strip():
                inline_key=f'PLAY_ANT_ZERO_DIRECTIONAL.html#script_{i}'
                offset=html[:m.start(2)].count('\n')
                inline.append((inline_key,body,offset))
                script_order.append(('INLINE',inline_key,body,offset))
        allmods=sorted(x[len(root):] for x in names if x.startswith(root+'modules/') and x.endswith('.js'))
        loaded_unique=list(dict.fromkeys(loaded)); missing=sorted(set(loaded_unique)-set(allmods))
        candidates=sorted(set(allmods)-set(loaded_unique))
        content={f:z.read(root+f).decode('utf-8-sig','replace') for f in allmods}
        inventory=[]
        for f in allmods:
            b=z.read(root+f);s=content[f]
            inventory.append([f,'YES' if f in loaded_unique else 'NO',loaded_unique.index(f)+1 if f in loaded_unique else '',len(b),s.count('\n')+1,hashlib.sha256(b).hexdigest()])
        tests_and_html=[n for n in names if n.endswith(('.html','.cjs','.py','.bat','.md','.json')) and not n.startswith(root+'modules/')]
        unused_refs=[]
        for fn in candidates:
            basename=fn.split('/')[-1]
            hits=[]
            for key in tests_and_html:
                if key==html_key:continue
                try:
                    if basename.encode('utf-8') in z.read(key):hits.append(key[len(root):])
                except Exception:pass
            unused_refs.append([fn,'; '.join(hits[:12]),len(hits)])
        units=[]
        for kind,key,body,offset in script_order:
            if kind=='INLINE': units.append((key,body,offset,'HTML_INLINE'))
            elif key in content: units.append((key,content[key],0,'LOADED_MODULE'))
        records=[]; globals_out=[]; counts=Counter();scope_counts=defaultdict(Counter)
        for loadidx,(name,s,offset,scope) in enumerate(units):
            masked=mask_js(s)
            for m in PROTO.finditer(masked):
                target=f'{m.group(1)}.{m.group(2)}';line=s[:m.start()].count('\n')+1+offset
                records.append([loadidx,scope,name,line,target, (s[m.start():m.start()+100].split('\n')[0]).strip()])
                counts[target]+=1;scope_counts[scope][target]+=1
            for kind,regex in [('window',WINDOW),('globalThis',GLOBAL_THIS)]:
                for m in regex.finditer(masked):
                    globals_out.append([loadidx,scope,name,s[:m.start()].count('\n')+1+offset,kind+'.'+m.group(1)])
        full_module=Counter();all_mod_records=[]
        for f in allmods:
            for m in PROTO.finditer(mask_js(content[f])):
                full_module[f'{m.group(1)}.{m.group(2)}']+=1
                all_mod_records.append((f,content[f][:m.start()].count('\n')+1, f'{m.group(1)}.{m.group(2)}'))
        cands=[]
        ownership=[]
        by_target=defaultdict(list)
        for rec in records: by_target[rec[4]].append(rec)
        for target,n in counts.most_common():
            if n < 2:continue
            html_count=scope_counts['HTML_INLINE'][target]
            module_count=scope_counts['LOADED_MODULE'][target]
            cands.append([target,n,html_count,module_count,n-1])
            first,last=by_target[target][0],by_target[target][-1]
            ownership.append([target,n,first[2],first[3],last[2],last[3]])
        global_unique=set(row[4] for row in globals_out)
        assets=[i for i in z.infolist() if i.filename.startswith(root) and not i.is_dir() and '/assets/' in i.filename]
        metrics={
          'input_zip':zip_path.name,'input_sha256':archive_sha,'zip_entries':len(names),
          'source_entrypoint':'PLAY_ANT_ZERO_DIRECTIONAL.html',
          'module_files_total':len(allmods),'module_script_references':len(loaded),'modules_loaded_unique':len(loaded_unique),
          'modules_not_directly_referenced':len(candidates),'loaded_missing_files':missing,
          'inline_script_blocks':len(inline),
          'prototype_assignment_count_all_loaded':sum(counts.values()),
          'prototype_assignment_count_modules_loaded':sum(scope_counts['LOADED_MODULE'].values()),
          'prototype_assignment_count_html_inline':sum(scope_counts['HTML_INLINE'].values()),
          'prototype_assignment_count_all_modules_including_unloaded':sum(full_module.values()),
          'distinct_prototype_method_targets_loaded':len(counts),
          'targets_reassigned_more_than_once':sum(n>1 for n in counts.values()),
          'assignments_beyond_first_per_target':sum(n-1 for n in counts.values() if n>1),
          'window_global_write_occurrences':len(globals_out),
          'window_global_unique_names':len(global_unique),
          'asset_directory_file_count':len(assets),
          'asset_directory_uncompressed_bytes':sum(x.file_size for x in assets),
          'asset_directory_compressed_bytes':sum(x.compress_size for x in assets),
          'spotlight':{k:{'all_loaded':counts[k],'inline':scope_counts['HTML_INLINE'][k], 'loaded_modules':scope_counts['LOADED_MODULE'][k]} for k in ['RunScene.update','Enemy.hurt','Enemy.draw','RunScene.enterNode','HubScene.update']},
          'definition':'A static regex scan after masking strings/comments. Counts are assignments, not proven runtime call-stack depth; loaded means static <script src> in the main HTML, not confirmed module side effects.',
        }
        write_csv(out/'D0_module_inventory.csv',['module','loaded_main_html','load_index','bytes','lines','sha256'],inventory)
        write_csv(out/'D0_overwrite_occurrences.csv',['load_index','scope','source','line','method','assignment_snippet'],records)
        write_csv(out/'D0_override_rankings.csv',['method','assignments_loaded_total','html_inline','loaded_module','reassignments_beyond_first'],cands)
        write_csv(out/'D0_method_ownership.csv',['method','assignment_count','first_source','first_line','final_assignment_source','final_line'],ownership)
        write_csv(out/'D0_global_writes.csv',['load_index','scope','source','line','window_key'],globals_out)
        write_csv(out/'D0_unloaded_module_candidates.csv',['module','other_nonmodule_references','other_reference_count'],unused_refs)
        (out/'D0_metrics.json').write_text(json.dumps(metrics,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
        (out/'D0_load_order.txt').write_text('\n'.join(f'{i+1:3} {f}' for i,f in enumerate(loaded))+'\n',encoding='utf-8')
    elapsed=time.perf_counter()-t0
    print(json.dumps({'metrics':metrics,'scan_wall_seconds':round(elapsed,3),'top_methods':cands[:18],'unused':unused_refs},ensure_ascii=False,indent=2))

if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('Usage: python debt_d0_scan.py <input.zip> <output_dir>')
    main(*sys.argv[1:])
