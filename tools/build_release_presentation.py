#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
# SPDX-License-Identifier: MIT
"""Generate the editable launch presentation and README SVG charts from an imported campaign.
Requires python-pptx. PDF export: LibreOffice --headless --convert-to pdf.
"""
import argparse, json, math, html
from pathlib import Path
from pptx import Presentation
from pptx.util import Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--output',type=Path,required=True);a=p.parse_args();OUT=a.output;
if OUT.resolve() == (ROOT/'assets/presentation').resolve(): raise SystemExit('Choose a separate draft output directory; the published 11-slide deck is editorially revised.')
OUT.mkdir(parents=True,exist_ok=True)
D=json.loads((ROOT/'assets/benchmarks/latest/campaign.json').read_text()); R=[r for r in D['records'] if r['status']=='validated']; A=D['applications']; ID=D['campaign']['campaign']; assert len(D['campaign']['groups'])>0
if ID != 'suite-20261207T053010576724Z':
 raise SystemExit('This launch deck contains revision-7-specific editorial context; review and update it before generating a different campaign. The website explorer is campaign-independent.')
W,H=576,720
BG='0D192B'; SURF='16273C'; TEXT='F2F6FA'; MUTED='AEC0D4'; TEAL='72D2B3'; BLUE='88B9EA'; SLATE='6482A3'; LINE='354C64'; ORANGE='F2B78B'; DARK='102237'
F='Lato'; MONO='Liberation Mono';
prs=Presentation();prs.slide_width=Pt(W);prs.slide_height=Pt(H);prs.core_properties.title='Clyth V1.0.0';prs.core_properties.author='Muhammad H. Ali';prs.core_properties.subject='Release presentation, '+ID

def col(c):return RGBColor.from_string(c.strip('#'))
def rect(s,x,y,w,h,c,stroke=None):
 sh=s.shapes.add_shape(MSO_SHAPE.RECTANGLE,Pt(x),Pt(y),Pt(w),Pt(h));sh.fill.solid();sh.fill.fore_color.rgb=col(c);sh.line.fill.background() if stroke is None else None
 if stroke:sh.line.color.rgb=col(stroke);sh.line.width=Pt(.7)
 return sh

def txt(s,x,y,w,h,text,size=14,color=TEXT,bold=False,align='left',font=F,italic=False,link=None):
 sh=s.shapes.add_textbox(Pt(x),Pt(y),Pt(w),Pt(h));tf=sh.text_frame;tf.clear();tf.word_wrap=True;tf.margin_left=tf.margin_right=tf.margin_top=tf.margin_bottom=Pt(0);tf.vertical_anchor=MSO_ANCHOR.TOP
 for i,line in enumerate(str(text).split('\n')):
  q=tf.paragraphs[0] if i==0 else tf.add_paragraph();q.alignment={'left':PP_ALIGN.LEFT,'center':PP_ALIGN.CENTER,'right':PP_ALIGN.RIGHT}[align];q.space_before=q.space_after=Pt(0);q.line_spacing=1.08
  r=q.add_run();r.text=line;r.font.name=font;r.font.size=Pt(size);r.font.color.rgb=col(color);r.font.bold=bold;r.font.italic=italic
  if link:sh.click_action.hyperlink.address=link
 return sh

def pic(s,path,x,y,w,h):
 iw,ih=Image.open(path).size;sc=min(w/iw,h/ih);s.shapes.add_picture(str(path),Pt(x+(w-iw*sc)/2),Pt(y+(h-ih*sc)/2),width=Pt(iw*sc),height=Pt(ih*sc))

def slide(section,title=None,sub=None):
 s=prs.slides.add_slide(prs.slide_layouts[6]);s.background.fill.solid();s.background.fill.fore_color.rgb=col(BG);n=len(prs.slides)
 rect(s,32,25,28,3,TEAL);txt(s,69,19,470,22,'C L Y T H   /   '+section.upper(),10.5,MUTED,True)
 rect(s,32,676,512,.7,LINE);txt(s,32,687,466,17,'V1.0.0  •  MUHAMMAD H. ALI',9.5,MUTED);txt(s,496,687,48,18,f'{n:02d}',10,MUTED,True,'right')
 if title:txt(s,32,57,512,87,title,31,TEXT,True)
 if sub:txt(s,32,139,512,51,sub,13.3,MUTED)
 return s

def foot(s,t,y=627):txt(s,32,y,512,46,t,10.7,MUTED)
def metric(s,x,y,w,big,label,detail=''):
 rect(s,x,y,w,.9,LINE);txt(s,x,y+12,w,48,big,33,TEAL,True);txt(s,x,y+57,w,34,label,13,TEXT,True)
 if detail:txt(s,x,y+92,w,38,detail,10.8,MUTED)

def fmt(n,d=2):return f'{n:,.{d}f}'
N={'clyth-stdlib':'Clyth','c-stdlib':'C','cpp-stdlib':'C++','rust-stdlib':'Rust','go-stdlib':'Go','java-stdlib':'Java','dotnet-native-aot':'C# AOT','dotnet-tiered-jit':'C# JIT','javascript-stdlib':'JS','clyth':'Clyth','c':'C','cpp':'C++','rust':'Rust','go':'Go','java':'Java','csharp-aot':'C# AOT','csharp':'C# JIT','javascript':'JavaScript','c-h2o':'C H2O','clyth-h2o':'Clyth H2O','h2o-clyth':'Clyth H2O','h2o-c-inline':'C H2O','clyth-web-http1':'Clyth HTTP','rust-hyper':'Rust Hyper','kestrel-native-aot':'Kestrel AOT','kestrel':'Kestrel JIT','java-netty':'Java Netty','java-spring':'Spring Boot','node-http':'Node.js','go-net-http':'Go net/http','go-fiber':'Go Fiber','cpp-beast':'Boost.Beast','cpp-posix':'C++ TCP control','rust-tcp':'Rust TCP control'}
LANES=['clyth-stdlib','c-stdlib','cpp-stdlib','rust-stdlib','go-stdlib','java-stdlib','dotnet-native-aot','dotnet-tiered-jit','javascript-stdlib']
LABELS=[('array.owned_copy_lifecycle','Owned array copy'),('array.preallocated_copy','Preallocated copy'),('array.scatter','Array scatter'),('array.sort','Integer sorting'),('vector.growth','Vector growth'),('list.append','List append'),('list.prepend','List prepend'),('list.known_node_edit','Known-node edit'),('map.replace','Map replacement'),('map.collision_insert','Custom-hash insert'),('set.miss','Set miss'),('string.counted_search','Counted search'),('string.find','Fixed search'),('scalar.recurrence','Integer recurrence'),('scalar.float_recurrence','Float recurrence')]
def matrix(phase='warm-kernel'):
 rows=[]
 for work,label in LABELS:
  rs=[r for r in R if r['track']=='idiomatic' and r['workload']==work and r['size']==16384 and r['phase']==phase]
  if not rs:continue
  assert len({r['comparison_group'] for r in rs})==1,(work,phase)
  rows.append((label,[next((r['statistics']['median'] for r in rs if r['implementation']==l),None) for l in LANES]))
 return rows
M=matrix();COLD=matrix('cold-first-kernel')
def lookup(work,impl,phase='warm-kernel'):
 r=[r for r in R if r['workload']==work and r['implementation']==impl and r['phase']==phase and (r['size']==16384 if phase!='warm-server' else r['size']==4096)];assert len(r)==1,(work,impl,len(r));return r[0]['statistics']['median']
def app(kind,protocol=None):
 return next(a for a in A if a['kind']==kind and (protocol is None or a['settings'].get('protocol')==protocol))
L=app('runtime-efficiency','auto')['cells']; H2=app('runtime-efficiency','h2')['cells']; H1=app('runtime-efficiency','http1')['cells']; REPEAT=app('http-concurrent')['cells']
def lane(cells,id):return next(c for c in cells if c['lane']==id)
def value(cells,id,k):return lane(cells,id)['metrics'][k]
def rrows(cells,k):return sorted([(N.get(c['lane'],c['lane']),c['metrics'][k],c['lane'].startswith('clyth')) for c in cells],key=lambda r:-r[1])
def barrows(s,rows,y=190,height=32,labelw=128,valw=75,unit='',dec=0,scale_max=None):
 maxv=scale_max or max(v for _,v,_ in rows);bw=512-labelw-valw-12
 for i,(label,v,is_clyth) in enumerate(rows):
  yy=y+i*height;txt(s,32,yy+1,labelw,22,label,12.5,TEXT,is_clyth);rect(s,32+labelw,yy+6,bw,11,LINE);rect(s,32+labelw,yy+6,max(.5,bw*v/maxv),11,TEAL if is_clyth else SLATE);txt(s,544-valw,yy+1,valw,23,fmt(v,dec)+unit,12.2,TEAL if is_clyth else TEXT,is_clyth,'right')
def heatcolor(q):
 if q is None:return SURF,MUTED
 if q<=1.05:return '21674E','FFFFFF'
 if q<=1.25:return '457E62','FFFFFF'
 if q<=2:return 'BDD1B3','172420'
 if q<=4:return 'E1CF98','272922'
 if q<=10:return 'CF9A62','222820'
 return 'A75143','FFFFFF'
def heat(s,rows,y=202):
 x=32; labelw=116; cw=44; rh=39
 for i,l in enumerate(LANES):txt(s,x+labelw+i*cw,y,cw,24,N[l],9.4,TEAL if i==0 else MUTED,True,'center')
 for j,(label,vals) in enumerate(rows):
  yy=y+28+j*rh;txt(s,x,yy+8,labelw-5,rh,label,10.9,TEXT,True);m=min(v for v in vals if v is not None)
  for i,v in enumerate(vals):
   q=None if v is None else v/m; bg,fg=heatcolor(q);xx=x+labelw+i*cw;rect(s,xx+1,yy,cw-2,rh-3,bg);txt(s,xx+1,yy+10,cw-2,rh-5,'—' if q is None else f'{q:.2f}×',10.2,fg,i==0,'center')

# 01 Cover
s=slide('Introducing V1.0.0');pic(s,ROOT/'assets/images/kite-mascot.png',54,72,468,271);pic(s,ROOT/'assets/images/clyth-wordmark.png',35,347,506,134);rect(s,111,496,354,1,LINE);txt(s,32,511,512,35,'Version 1.0.0',22,TEXT,True,'center');txt(s,32,552,512,82,'Write with intention,\nKite pays attention,\nto provide the best performance retention.',15.5,MUTED,False,'center',italic=True);txt(s,32,640,512,28,'A native systems programming language.',13,BLUE,False,'center')
# 02 origin and language
s=slide('Language design','A compiler that carries more of the ownership proof.','A familiar C-like surface, independent copies, explicit views and intentional transfers.')
for i,(h,b) in enumerate([('Copy by default','Independent logical values.'),('View by opting in','Borrow the existing storage.'),('Transfer by intent','Move ownership explicitly.')]):
 y=194+i*53;rect(s,32,y,4,37,TEAL);txt(s,46,y,195,24,h,15,TEXT,True);txt(s,247,y,297,45,b,13,MUTED)
rect(s,32,365,512,193,SURF);code='vector<int32> original = new vector<int32>();\noriginal.push(10);\nvector<int32> copy = original;\ncopy[0] = 20;\nview<vector<int32>> observed = original;\nvector<int32> moved = original.transfer();\noriginal = null;\nobserved[0] = 42;'
txt(s,45,382,487,165,code,12.9,BLUE,font=MONO);txt(s,32,574,512,68,'The view can follow the transferred backing. The independent copy retains 20. Kite checks the lifetime relationships and generates deterministic cleanup.',13.5,TEXT);foot(s,'Excerpt from the documented ownership conformance example; full program in the language guide.',643)
# 03 pipeline
s=slide('Compiler','From the C++ alpha to a self-hosted compiler.','Nearly five years of research, architectural restarts and development; later implementation was extensively AI-assisted.')
for i,(title,detail) in enumerate([('V0.5.0 alpha','C++ and LLVM IR construction libraries'),('Go bootstrap seed','Minimal compiler for the canonical Clyth source'),('Self-hosted Clyth','Stage 2 and Stage 3 LLVM and executables reproduce byte-for-byte')]):
 y=199+i*77;txt(s,32,y,46,40,f'0{i+1}',22,TEAL,True);txt(s,86,y,458,25,title,18,TEXT,True);txt(s,86,y+29,450,42,detail,12.5,MUTED);rect(s,86,y+65,458,.7,LINE)
txt(s,32,439,512,28,'The production architecture',18,TEXT,True)
for i,(t,b) in enumerate([('Core IR / Kite','Typed semantic operations, local optimization and proof'),('LAEC-OG','Ownership, lifetimes, storage and cleanup'),('LLVM / Zig','Native code generation; musl + mimalloc')]):
 y=480+i*49;rect(s,32,y,512,42,SURF);txt(s,44,y+9,145,24,t,13.4,TEAL,True);txt(s,194,y+8,338,29,b,12,MUTED)
foot(s,'Logical responsibilities, not a claim that every stage materializes a whole-program IR graph.',639)
# 04/05 heatmaps
for page,rows,sub in [(1,M[:8],'Arrays, dynamic sequences and linked lists.'),(2,M[8:],'Associative containers, strings and scalar kernels.')]:
 s=slide('Benchmark matrix',f'Native and managed languages.\n{page} / 2',sub+' Warm-kernel medians; 16,384 elements or operations. Lower is better.');heat(s,rows,205)
 yy=205+28+len(rows)*39+13
 for i,(c,t) in enumerate([('21674E','≤ 1.05×'),('BDD1B3','≤ 2×'),('E1CF98','≤ 4×'),('A75143','> 10×')]):rect(s,32+i*128,yy,12,12,c);txt(s,49+i*128,yy-1,103,18,t,10.2,MUTED)
 txt(s,32,yy+22,512,56,'Each cell is time divided by the lowest available median in its row. A dash means no equivalent validated result. Six timed blocks per displayed lane; numerical ranks are not significance tests.',11.1,MUTED)
 if page==1:foot(s,'The cold phase and absolute measurements are available in the benchmark explorer. Some managed runtimes did not reach the timing plateau gate.',630)
 else:foot(s,'Custom-hash insertion includes 16 keys per hash. C# AOT leads that row; C++ leads integer recurrence. Unsupported cells remain visible.',630)
# 06 lifecycle and cold tradeoff
clyth_l=value(L,'clyth','operations_per_second');cpp_l=value(L,'cpp','operations_per_second');rust_l=value(L,'rust','operations_per_second')
s=slide('Runtime efficiency','Construction, validation, reclamation.','Complete 16,384-element Vector lifecycles per second; one four-second observation per implementation.')
barrows(s,rrows(L,'operations_per_second'),194,30,125,75,dec=0)
metric(s,32,484,242,f'{clyth_l/cpp_l:.2f}×','Throughput vs. C++');metric(s,302,484,242,f'{value(L,"clyth","p99_us"):.3f} µs','Clyth p99 lifecycle latency')
txt(s,32,593,512,50,'Cold growth is a different workload: Clyth 5.699 ns/push, Rust 1.018 ns/push; warmed Clyth 0.179 ns/push.',12.3,ORANGE);foot(s,'Short observations did not meet the 16-second stability threshold. All nine reported zero failures.',646)
# 07 matched native h2o
ct=lookup('http.h2.inline.requests_per_second','h2o-clyth','warm-server');cc=lookup('http.h2.inline.requests_per_second','h2o-c-inline','warm-server');cpu=lookup('http.h2.inline.server_cpu_ns_per_request','h2o-clyth','warm-server');cpuc=lookup('http.h2.inline.server_cpu_ns_per_request','h2o-c-inline','warm-server')
s=slide('Matched HTTP/2','The original performance goal: native C parity.','Same inline-response workload, one persistent connection, 16 multiplexed streams, plaintext HTTP/2.')
metric(s,32,194,512,f'{ct:,.0f}','Requests/sec · native Clyth H2O');barrows(s,[('Clyth H2O',ct,True),('Native C H2O',cc,False)],313,41,142,85,dec=0)
txt(s,32,410,512,28,'Server CPU time per request',17,TEXT,True);barrows(s,[('Clyth H2O',cpu,True),('Native C H2O',cpuc,False)],451,37,142,92,unit=' ns',dec=1)
rect(s,32,537,512,.8,LINE);txt(s,32,550,512,31,f'{100*(1-cpu/cpuc):.1f}% less server CPU time per request',20,TEAL,True);txt(s,32,589,512,45,f'p99: {lookup("http.h2.inline.p99_us","h2o-clyth","warm-server"):.2f} vs {lookup("http.h2.inline.p99_us","h2o-c-inline","warm-server"):.2f} µs. Equal median peak RSS: {lookup("http.h2.inline.peak_rss_kib","h2o-clyth","warm-server")/1024:.2f} MiB.',13,MUTED);foot(s,'Six interleaved blocks. Throughput confidence intervals overlap; describe this result as parity, not a proven throughput win.',638)
# 08 & 09 repeated HTTP compare, include all framework lanes but TCP controls explicitly distinguished
for proto in ['HTTP/2','HTTP/1.1']:
 cs=[c for c in REPEAT if c['configuration']['protocol']==proto and c['configuration']['workers']==1];cs.sort(key=lambda c:-c['metrics']['requests_per_second']['median']);s=slide('Repeated application benchmarks',f'{proto} framework comparison.','One worker; six interleaved blocks; plaintext 13-byte inline response. Throughput and median peak process RSS.')
 txt(s,32,190,188,24,'Implementation',11,MUTED,True);txt(s,221,190,168,24,'Requests/sec',11,MUTED,True);txt(s,447,190,97,24,'Peak MiB',11,MUTED,True,'right');maxv=max(c['metrics']['requests_per_second']['median'] for c in cs);rh=28 if len(cs)>10 else 36
 for i,c in enumerate(cs):
  y=220+i*rh;is_c=c['lane'].startswith('clyth');v=c['metrics']['requests_per_second']['median'];rss=c['metrics']['rss_peak_kib']['median']/1024;txt(s,32,y,185,25,N.get(c['lane'],c['lane']),11.7,TEXT,is_c);rect(s,221,y+5,95,9,LINE);rect(s,221,y+5,95*v/maxv,9,TEAL if is_c else SLATE);txt(s,321,y,102,23,f'{v:,.0f}',11.5,TEAL if is_c else TEXT,is_c,'right');txt(s,442,y,102,23,fmt(rss),11.5,TEXT,is_c,'right')
 y=220+len(cs)*rh+10
 if proto=='HTTP/2':txt(s,32,y,512,58,'Clyth reaches native-C-class throughput in the repeated one-worker portfolio, with lower measured peak RSS. At four workers, the two native H2O implementations again have near-equal medians.',13.5,TEXT);foot(s,'Eight connections, eight streams each (concurrency 64). Four-worker configurations and latency intervals are in the explorer.',635)
 else:txt(s,32,y,512,42,'The four-worker Clyth HTTP median was 239,814 req/s, near Boost.Beast’s 239,821 req/s.',13.1,TEAL,True);foot(s,'Eight persistent connections (concurrency 8). TCP controls are separate minimal adapters, not complete frameworks.',641)
# 10 short efficiency measurements
s=slide('Runtime observations','Small memory footprints under load.','Separate four-second efficiency observations. These are not repeated timing-stability results.')
for i,(cells,cl,proto) in enumerate([(H2,'clyth-h2o','HTTP/2'),(H1,'clyth-web-http1','HTTP/1.1')]):
 y=192+i*207;cv=value(cells,cl,'operations_per_second');rss=value(cells,cl,'rss_peak_kib')/1024;txt(s,32,y,512,31,proto,20,TEXT,True);metric(s,32,y+43,248,f'{cv:,.0f}','Clyth requests/sec');metric(s,302,y+43,242,f'{rss:.2f} MiB','Clyth peak RSS');txt(s,32,y+151,512,42,f'Native C H2O: {value(cells,"c-h2o","operations_per_second"):,.0f} req/s, {value(cells,"c-h2o","rss_peak_kib")/1024:.2f} MiB peak RSS.',12.8,MUTED)
foot(s,'One worker, plaintext, same protocol-specific load as the short observation portfolio. Each lane has one independent observation; fewer than 16 seconds of measured stability.',621)
# 11 CDB
s=slide('Developer experience','CDB: inspect what your program does.','Recorded source observations, ownership history, locals, frames, threads and execution branching.')
pic(s,ROOT/'assets/images/cdb-workbench.png',32,202,512,336);txt(s,32,548,512,71,'The installed workbench follows a recorded invoice through its ownership transfer. Branching reruns a compatible instrumented program with a changed input and verifies the shared history.',13.4,TEXT);foot(s,'Actual CDB screenshot from the release qualification demonstration. Live native breakpoints and stepping use GDB; navigating a recording does not rewind a native process.',632)
# 12 ecosystem
s=slide('Distribution','A small core. An independent ecosystem.','The compiler is the development tool, not a mandatory dependency bundle for every application.')
for y,title,detail in [(190,'Core SDK','Compiler · standard library · LSP · CDB · clythp'),(277,'Official packages','H2O · HTTP · GUI · graphics · crypto · experimental TLS and serial'),(364,'Linux distributions','RPM · DEB · relocatable SDK · reproducible source archive')]:
 rect(s,32,y,512,72,SURF);txt(s,46,y+10,484,25,title,17,TEAL,True);txt(s,46,y+37,484,35,detail,12.7,TEXT)
txt(s,32,466,512,32,'Built on open-source engineering',19,TEXT,True);txt(s,32,506,512,84,'CC / Verstable, Boost, STC, RapidHash and StringZilla inform selected native implementations. LLVM, Zig, musl and mimalloc provide the established native foundations.',14,MUTED);foot(s,'Original contributions: MIT. Applicable upstream licenses and pinned provenance remain in force. Native TLS stays experimental; qualified OpenSSL providers are retained.',620)
# 13 methodology + destinations
s=slide('Explore Clyth','Try it. Read it. Reproduce it.','The complete implementation, language specification, raw benchmark data and qualification evidence are available through the project.')
for i,(title,url,desc) in enumerate([('Compiler and downloads','https://github.com/mali5820k/Cobralyth','Source, Linux SDK and reproducible build instructions'),('Documentation and specification','https://mali5820k.github.io/clyth-docs/','Language reference, examples and interactive performance explorer'),('Official package registry','https://github.com/mali5820k/clythp-public-registry','Versioned source packages and dependency verification')]):
 y=195+i*85;txt(s,32,y,512,27,title,17,TEAL,True);txt(s,32,y+27,512,24,url,12.3,BLUE,link=url);txt(s,32,y+51,512,27,desc,11.9,MUTED);rect(s,32,y+77,512,.7,LINE)
txt(s,32,472,512,27,'Measurement notes',16,TEXT,True);txt(s,32,509,512,100,'Intel Core i5-13600K · Nobara Linux · x86-64. Production musl/mimalloc, no ThinLTO. 23 scheduled groups completed. Eight languages, nine language lanes. Repeated samples, unsupported workloads and short observations are reported separately.',12.5,MUTED);txt(s,32,611,512,36,'Campaign: '+ID,10.1,BLUE,font=MONO);foot(s,'Workload-specific evidence, not a universal claim of language superiority. Current SDK: V1.0.0 revision 7.',649)
prs.save(str(OUT/'Clyth-V1.0.0.pptx'))
# Compact, self-contained SVG charts for README, authored from the same campaign.
def svg_start(w,h):return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>Clyth release benchmark comparison</title><rect width="{w}" height="{h}" rx="8" fill="#{BG}"/>']
def st(o,x,y,t,size=19,c=TEXT,b=False,anchor='start'):
 o.append(f'<text x="{x}" y="{y}" fill="#{c}" font-family="Arial, sans-serif" font-size="{size}" font-weight="{700 if b else 400}" text-anchor="{anchor}">{html.escape(str(t))}</text>')
def sr(o,x,y,w,h,c):o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#{c}"/>')
def save(name,o): (OUT/name).write_text('\n'.join(o+['</svg>'])+'\n')
o=svg_start(1080,365);st(o,28,40,'CLYTH 1.0.0 / PRODUCTION BENCHMARKS',16,MUTED,True)
for x,big,label in [(28,f'{ct:,.0f}','Matched HTTP/2 req/s'),(393,f'{clyth_l:,.0f}','Vector lifecycles/sec'),(758,f'{lookup("array.sort","cpp-stdlib")/lookup("array.sort","clyth-stdlib"):.2f}×','Integer sort vs. C++')]:
 sr(o,x,68,294,1,LINE);st(o,x,122,big,43,TEAL,True);st(o,x,151,label,17,TEXT,True)
st(o,28,207,'Matched native H2O / requests per second',18,TEXT,True)
for i,(n,v,c) in enumerate([('Clyth',ct,TEAL),('C',cc,SLATE)]):
 y=225+i*38;st(o,28,y+16,n,17);sr(o,110,y,738,17,LINE);sr(o,110,y,738*v/max(ct,cc),17,c);st(o,1051,y+16,f'{v:,.0f}',17,TEXT,True,'end')
st(o,28,321,'HTTP/2: six blocks; overlapping throughput intervals. Vector: one four-second observation.',14,MUTED);st(o,28,344,'Warm sorting at 16,384 elements. Intel i5-13600K / Nobara Linux. SDK revision 7.',14,MUTED);save('release-overview.svg',o)
o=svg_start(1080,680);st(o,28,40,'Warm-kernel performance across eight languages',26,TEXT,True);st(o,28,67,'Time / fastest available median in row · 16,384 elements or operations · six blocks',16,MUTED)
labelw=222;cw=91;rh=33;x=28;y=107
for i,l in enumerate(LANES):st(o,x+labelw+i*cw+cw/2,y,N[l],15,TEAL if i==0 else MUTED,True,'middle')
for j,(lab,vals) in enumerate(M):
 yy=120+j*rh;st(o,x,yy+22,lab,16,TEXT,True);mn=min(v for v in vals if v is not None)
 for i,v in enumerate(vals):
  q=None if v is None else v/mn;bg,fg=heatcolor(q);xx=x+labelw+i*cw;sr(o,xx+1,yy,cw-2,rh-3,bg);st(o,xx+cw/2,yy+21,'—' if q is None else f'{q:.2f}×',15,fg,i==0,'middle')
st(o,28,641,'Green: fastest / near parity. Higher ratios are slower. —: no equivalent validated result.',14,MUTED);st(o,28,663,'Numerical median comparisons; not significance tests. Cold results and absolute values are in the explorer.',14,MUTED);save('language-heatmap.svg',o)
o=svg_start(1080,500);st(o,28,39,'Complete Vector lifecycle',26,TEXT,True);st(o,28,66,'16,384 elements · completed lifecycles/sec · one four-second observation per lane',16,MUTED)
for i,(name,v,c) in enumerate(rrows(L,'operations_per_second')):
 yy=93+i*39;st(o,28,yy+19,name,18,TEXT,c);sr(o,190,yy,712,19,LINE);sr(o,190,yy,712*v/clyth_l,19,TEAL if c else SLATE);st(o,1050,yy+19,f'{v:,.0f}',18,TEXT,c,'end')
st(o,28,465,'All nine lanes reported zero failures. Not a long-duration stability result.',16,MUTED);save('vector-lifecycle.svg',o)
print(f'Generated {len(prs.slides)} slides and three SVG charts from {ID}')
