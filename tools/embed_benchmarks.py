#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
"""Generate a static browser data script from imported benchmark JSON."""
import json
from pathlib import Path

def embed(root):
    root=Path(root)
    lines=['/* Generated from benchmark JSON; do not edit. */']
    for name, rel in [('ClythCampaignData','latest/campaign.json'),('ClythHistoricalData','local-measurements.json')]:
        p=root/'assets/benchmarks'/rel
        if p.is_file():
            data=json.loads(p.read_text())
            lines.append('window.'+name+' = '+json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')+';')
    out=root/'assets/js/benchmark-data.js';tmp=out.with_suffix('.tmp');tmp.write_text('\n'.join(lines)+'\n');tmp.replace(out)
if __name__=='__main__': embed(Path(__file__).resolve().parents[1])
