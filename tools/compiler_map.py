#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
# SPDX-License-Identifier: MIT
"""Regenerate the offline explorer from the canonical production manifest."""
import argparse
import hashlib
import json
from pathlib import Path
import re

SITE = Path(__file__).resolve().parents[1]
DEFAULT_COMPILER_ROOT = SITE.parent / "Cobralyth"
GROUPS = [
    ('entry', 'Frontend', 'Tokenization and symbol resolution',
     'The compiler reads the trusted prelude and framed module inputs, tokenizes them, specializes declarations and checks signatures.',
     'compiler lexer modules symbols specialize constructors records delegates integers iteration'),
    ('core', 'Kite and Core IR', 'Typed operations and control flow',
     'Kite queues pure scalar operations inside a basic block. Memory operations, calls and exceptional edges constrain folding and propagation.',
     'kite parser loop_ranges places static_arrays packed packed_splice append_loops key_layout byte_kernels'),
    ('ownership', 'LAEC-OG', 'Ownership, placement and cleanup',
     'Construction, consumption and view contracts establish ownership. Lifetime checks and cleanup use successful commits, lexical scopes and exception handlers.',
     'ownership lifetimes placement exceptions routines captures resources effects frame_fields owned_results'),
    ('storage', 'Storage and specialization', 'Collection and string operations',
     'Kite can reuse a validated probe across a preserved path, or select a profitable clone layout when it can establish how the copy is traversed.',
     'probe traversal copy_layout cluster_copy directory_shapes directory native_spans native_nodes managed_arrays lexical_text text_values text_arguments ordinary_layout'),
    ('output', 'Native lowering', 'LLVM and the native ABI',
     'Lowering emits typed operations, explicit cleanup and ABI calls. The public driver links with the pinned musl toolchain and mimalloc.',
     'llvm native_adapters net_adapters'),
]


def build(root):
    base = root / 'compiler/selfhost'
    canonical = set((base / 'sources.txt').read_text().splitlines())
    files = {}
    stages = []
    for ident, title, subtitle, contract, names in GROUPS:
        paths = []
        for name in names.split():
            member = name + '.clyth'
            if member not in canonical:
                raise ValueError(f'Unexpected or duplicate source {member}')
            canonical.remove(member)
            source = base / member
            path = source.relative_to(root).as_posix()
            lines = source.read_text().splitlines()
            symbols = []
            for i, line in enumerate(lines, 1):
                hit = re.match(r'^(?:int32|bool|int64|string|void)\s+(\w+)\s*\(', line)
                if hit:
                    symbols.append(dict(name=hit[1], line=i))
            files[path] = dict(path=path, title=name.replace('_', ' '), status='production',
                               role=subtitle, excerpt='\n'.join(lines[:22]), symbols=symbols,
                               lines=len(lines), sha256=hashlib.sha256(source.read_bytes()).hexdigest())
            paths.append(path)
        stages.append(dict(id=ident, title=title, subtitle=subtitle, contract=contract, paths=paths))
    if canonical:
        raise ValueError(f'Unmapped production sources: {sorted(canonical)}')
    return dict(stages=stages, files=files, reviewed='V1.0.0',
                notice='Paths and declaration lines refer to the production self-hosted source manifest.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--compiler-root', type=Path, default=DEFAULT_COMPILER_ROOT, help='path to a Cobralyth source checkout')
    args = parser.parse_args()
    output = SITE / 'assets/js/compiler-map-data.js'
    text = 'window.CLYTH_COMPILER_MAP = ' + json.dumps(build(args.compiler_root.resolve()), ensure_ascii=False, indent=2) + ';\n'
    if args.check:
        if output.read_text() != text:
            raise SystemExit('Refresh the explorer with tools/compiler_map.py')
    else:
        output.write_text(text)
