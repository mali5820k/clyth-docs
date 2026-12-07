#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
"""Import an explicit completed campaign from a benchmark results directory."""
import argparse, json, pathlib, shutil, tempfile, hashlib
P=pathlib.Path

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('results',type=P);p.add_argument('--campaign',required=True);a=p.parse_args()
 root=a.results.resolve(); dest=P(__file__).resolve().parents[1]/'assets/benchmarks'; latest=json.loads((root/'latest.json').read_text())
 if not a.campaign or P(a.campaign).name!=a.campaign:raise SystemExit('Invalid campaign ID')
 campaign=json.loads((root/'campaigns'/a.campaign/'index.json').read_text()); assert campaign['campaign']==a.campaign
 if not all(g['status']=='completed' for g in campaign['groups'].values()):raise SystemExit('Campaign incomplete')
 runs={r for g in campaign['groups'].values() for r in g.get('raw',[])}
 records=[r for r in latest['records'] if r['run'] in runs]
 # Publication latest may have replaced earlier runs; recover from immutable history when present.
 keys={(r['run'],r['comparison_group'],r['implementation'],r['workload']) for r in records}
 for h in latest.get('history',[]):
  if h['run'] not in runs:continue
  d=json.loads((root/h['file']).read_text())
  for r in d.get('records',[]):
   r=dict(r,run=h['run'],measured_at=h['measured_at']);k=(r['run'],r['comparison_group'],r['implementation'],r['workload'])
   if k not in keys:records.append(r);keys.add(k)
 apps=[]
 for a1 in latest.get('application_portfolio',[]):
  if a1['run'] in runs:
   d=json.loads((root/a1['file']).read_text());apps.append(d)
 covered={r['run'] for r in records}|{d['id'] for d in apps}
 if not runs<=covered:raise SystemExit('Missing campaign runs: '+str(runs-covered))
 data={'schema_version':1,'campaign':campaign,'records':records,'applications':apps,'availability':[r for r in latest.get('availability',[]) if r['run'] in runs],'machines':latest.get('machines',{}),'methodology':latest['methodology']}
 annotations=dest/'campaign-environments.json'
 if annotations.is_file():
  extra=json.loads(annotations.read_text()).get(a.campaign)
  if extra: data['operator_environment']=extra
 # Copy evidence in original directory layout; no silent mixing in the active view.
 dest.mkdir(parents=True,exist_ok=True); target=dest/'published'; target.mkdir(exist_ok=True)
 for f in root.rglob('*'):
  if f.is_file() and not f.is_symlink():
   out=target/f.relative_to(root);out.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,out)
 out=dest/'latest'/'campaign.json';out.parent.mkdir(exist_ok=True);tmp=out.with_suffix('.tmp');tmp.write_text(json.dumps(data,indent=2)+'\n');tmp.replace(out)
 from embed_benchmarks import embed
 embed(dest.parents[1])
 print(f'{campaign["campaign"]}: {len(records)} operation records; {sum(len(x["cells"]) for x in apps)} application cells')
if __name__=='__main__':main()
