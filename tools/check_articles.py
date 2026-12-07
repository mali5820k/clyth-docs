#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 Muhammad H. Ali
# SPDX-License-Identifier: MIT
"""Validate the current website's navigation, local references and published examples."""
import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess
from urllib.parse import unquote, urlsplit

SITE = Path(__file__).resolve().parents[1]


class Article(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.examples = []
        self.check = None
        self.source = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == 'pre':
            self.check = fields.get('data-check', 'unclassified')
            self.source = []
        if tag == 'a' and 'href' in fields:
            self.links.append(fields['href'])

    def handle_data(self, data):
        if self.check is not None:
            self.source.append(data)

    def handle_endtag(self, tag):
        if tag == 'pre' and self.check is not None:
            self.examples.append((self.check, ''.join(self.source).strip() + '\n'))
            self.check = None


def digest(data):
    return hashlib.sha256(data).hexdigest()


def run_example(compiler, cwd, build_root, kind, source, modules):
    if kind == 'shell':
        subprocess.run(['bash', '-n'], input=source, text=True, check=True, cwd=cwd)
        return 'shell syntax checked'
    if kind == 'json':
        json.loads(source)
        return 'JSON syntax checked'
    if kind == 'service-example':
        # A server example requires an independently installed package closure,
        # a compatible client and explicit shutdown. Do not count it as a unit
        # test or start a listener during a routine documentation check.
        return 'manual service example (optional package required; not executed)'
    filename = cwd / 'example.clyth' 
    filename.write_text(source)
    if kind.startswith('reject:'):
        expected = kind.removeprefix('reject:')
        result = subprocess.run([compiler,'check',filename],cwd=build_root,text=True,capture_output=True)
        codes = [item['code'] for item in json.loads(result.stdout)['diagnostics'] if item['severity'] == 1]
        if result.returncode != 1 or codes != [expected]:
            raise ValueError(f'{filename}: expected {expected}, got {codes} with exit {result.returncode}')
        return 'rejected ' + expected
    if kind.startswith('module:'):
        name = kind.removeprefix('module:')
        module = cwd/(name+'.cmod')
        subprocess.run([compiler,'build-module',filename,'--name',name,'-o',module],cwd=build_root,check=True)
        modules[name] = module
        return 'module built: ' + name
    args = []
    if kind.startswith('client:'):
        name = kind.removeprefix('client:')
        args = ['--module', name+'='+str(modules[name])]
    elif kind != 'run':
        raise ValueError(f'{cwd}: unclassified current documentation example')
    subprocess.run([compiler,'build',filename,*args,'-o',cwd/'example'],cwd=build_root,check=True)
    subprocess.run([cwd/'example'],cwd=cwd,check=True,timeout=10)
    return 'native exit 0'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--compiler', type=Path, help='Installed Clyth compiler for native example checks')
    parser.add_argument('--static-only', action='store_true', help='Check routes, local references, shell and JSON syntax without executing Clyth examples')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    if not args.static_only and args.compiler is None:
        parser.error('--compiler is required unless --static-only is specified')
    compiler = None if args.static_only else args.compiler.resolve(strict=True)
    out = args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    encoded = (SITE/'assets/js/pages.js').read_text().removeprefix('window.CLYTH_DOCS = ').strip().removesuffix(';')
    data = json.loads(encoded)
    pages = {p['slug']: p for p in data['pages']}
    if len(pages) != len(data['pages']):
        raise ValueError('duplicate page identifier')
    for entry in data['navigation']:
        for item in entry['pages']:
            if item['slug'] not in pages or pages[item['slug']].get('redirect'):
                raise ValueError(f'invalid navigation target: {item}')
    checked = {}
    for slug, page in pages.items():
        stub = SITE/'docs'/(slug+'.html')
        if not stub.is_file():
            raise ValueError(f'missing page entrypoint: {stub}')
        record = {'title': page['title'], 'html_sha256': digest(page['html'].encode())}
        checked[slug] = record
        if page.get('redirect'):
            redirect = page['redirect']
            if redirect not in pages or pages[redirect].get('redirect'):
                raise ValueError(f'{slug}: invalid redirect to {redirect}')
            record['redirect'] = redirect
        historical = page['section'] == 'Historical'
        if historical:
            record['historical'] = True
        body = Article()
        body.feed(page['html'])
        body.close()
        for href in body.links:
            if href.startswith('#/docs/'):
                if href.split('/')[2] not in pages:
                    raise ValueError(f'{slug}: missing documentation route {href}')
            elif not urlsplit(href).scheme and not href.startswith('#'):
                if not (SITE/unquote(urlsplit(href).path)).is_file():
                    raise ValueError(f'{slug}: missing resource {href}')
        if historical:
            # Archived listings may use superseded syntax. Link checking still applies.
            continue
        examples = []
        modules = {}
        for i, (kind, source) in enumerate(body.examples):
            work = out/slug/str(i + 1)
            work.mkdir(parents=True,exist_ok=True)
            if args.static_only and kind not in ('shell', 'json', 'service-example'):
                if not (kind == 'run' or kind.startswith(('reject:', 'module:', 'client:'))):
                    raise ValueError(f'{slug}: unclassified example {kind}')
                result = 'native check not run (static-only)'
            else:
                result = run_example(compiler,work,out,kind,source,modules)
            examples.append({'source_sha256': digest(source.encode()), 'result':result})
        if examples:
            record['examples'] = examples
    meta = None if args.static_only else json.loads(subprocess.check_output([compiler,'--metadata']))
    report = {'validationMode': 'static-only' if args.static_only else 'native',
              'frontendSha256': None if meta is None else meta['frontendSha256'], 'pages': checked}
    (out/'articles.json').write_text(json.dumps(report,indent=2)+'\n')
    statuses = [x['result'] for p in checked.values() for x in p.get('examples',[])]
    print(f'{len(checked)} pages; {statuses.count("native exit 0")} programs executed; '
          f'{sum(s.startswith("rejected ") for s in statuses)} expected rejection(s); '
          f'{statuses.count("shell syntax checked")} shell command blocks parsed; '
          f'{statuses.count("JSON syntax checked")} JSON blocks parsed; '
          f'{statuses.count("native check not run (static-only)")} native checks not run; '
          f'{sum(s.startswith("manual service example") for s in statuses)} manual service examples')


if __name__ == '__main__':
    main()
