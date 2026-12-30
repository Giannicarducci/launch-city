"""Build the offline game and, with --zip, the source and Firebase archives."""
import argparse
import base64
import hashlib
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'
HTML_NAME = 'Launch-City-Career.html'


def asset(match):
    image = DIST / match[1]
    media = {'.ttf': 'font/ttf', '.png': 'image/png', '.webp': 'image/webp'}[image.suffix]
    return "url('data:" + media + ';base64,' + base64.b64encode(image.read_bytes()).decode() + "')"


def css(match):
    sheet = (DIST / match[1]).read_text(encoding='utf-8')
    return '<style>' + re.sub(r'url\("([^"]+)"\)', asset, sheet) + '</style>'


def script(match):
    source = (DIST / match[1]).read_text(encoding='utf-8')
    if '</script' in source.lower():
        raise ValueError(f'Unescaped script terminator in {match[1]}')
    return '<script>' + source + '</script>'


def build_html(out):
    html = (DIST / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
    html = re.sub(r'<script src="([^"]+)"></script>', script, html)
    notices = [ROOT / 'LICENSE', *sorted((DIST / 'assets').glob('*LICENSE*'))]
    licenses = '\n'.join(p.read_text(encoding='utf-8') for p in notices)
    html = html.replace('</head>', '<!-- ' + licenses.replace('--', '- -') + ' -->\n</head>')
    for key in ('assets/', '<script src=', '<link rel="stylesheet"', '/workspace/', '/mnt/data/', 'api_key='):
        if key in html:
            raise ValueError(f'Unexpected reference in offline game: {key}')
    path = out / HTML_NAME
    path.write_bytes(html.encode('utf-8'))
    print(path, path.stat().st_size)


def archive(path, files, prefix=''):
    entries = {prefix + p.relative_to(ROOT).as_posix(): p for p in sorted(files)}
    for name, p in entries.items():
        if not p.is_file() or p.is_symlink() or p.resolve() != p:
            raise ValueError(f'Missing or unsafe package input: {name}')
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED) as bundle:
        for name, p in entries.items():
            bundle.write(p, name)
    with zipfile.ZipFile(path) as test:
        if test.namelist() != list(entries):
            raise ValueError(f'Unexpected archive manifest in {path}')
        for name, p in entries.items():
            if test.read(name) != p.read_bytes():
                raise ValueError(f'Archive content mismatch for {name}')
    print(path, path.stat().st_size, len(entries), 'files verified')


def build_archives(out):
    config = [ROOT / name for name in ('firebase.json', '.firebaserc', 'database.rules.json', 'FIREBASE.md')]
    if json.loads(config[1].read_text())['projects']['default'] != 'launch-city':
        raise ValueError('Unexpected Firebase project')
    if json.loads(config[0].read_text())['hosting']['public'] != 'dist':
        raise ValueError('Firebase public folder should be dist')
    json.loads(config[2].read_text())
    public = [p for p in DIST.rglob('*') if p.is_file()]
    for p in public:
        rel = p.relative_to(DIST)
        if not ((len(rel.parts) == 1 and p.suffix in ('.html', '.css', '.js', '.mjs')) or
                (len(rel.parts) == 2 and rel.parts[0] == 'assets' and p.suffix in ('.png', '.webp', '.ttf', '.txt'))):
            raise ValueError(f'Unexpected public file: {rel}')
    for name in ('index.html', 'saves.js', 'account.mjs', 'campaign.js', 'productlab.js', 'leaderlab.js', 'livingco.js', 'reach.js', 'reach.css'):
        if DIST / name not in public:
            raise ValueError(f'Incomplete release, missing {name}')
    checks = ROOT / 'release.sha256'
    checks.write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(ROOT).as_posix()+'\n' for p in sorted(public+config[:2])))
    config.extend([checks, ROOT / 'Publish Launch City.command', ROOT / 'LICENSE'])
    docs = [ROOT / name for name in ('README.md', 'ROADMAP.md', 'CONTRIBUTING.md', 'FUTURE-LEVELS.md', 'office-art-direction.md', 'build.py', 'logic-check.cjs',
                                     'Level-1-Logic.md', 'Level-1-Retest.md', 'Launch-City-Career-Testing.md')]
    docs.extend((ROOT / 'docs').rglob('*.md'))
    docs.extend((ROOT / 'docs' / 'screenshots').glob('*.png'))
    repository = [ROOT / '.gitignore', *(ROOT / '.github').rglob('*.md'),
                  *(ROOT / '.github' / 'workflows').glob('*.yml'), *(ROOT / '.github' / 'workflows').glob('*.yaml')]
    provider = [ROOT / 'hosting' / name for name in ('provider.mjs', 'package.json', 'package-lock.json')]
    if (ROOT / "hosting/check-rules.mjs").is_file():
        provider.append(ROOT / "hosting/check-rules.mjs")
    archived = [p for p in (ROOT / 'archived').rglob('*') if p.is_file()]
    private = docs + repository + provider + archived + list((ROOT / 'tests').glob('*.cjs'))
    archive(out / 'Launch-City-Career-Source.zip', public + config + private, 'Launch-City/')
    archive(out / 'Launch-City-Firebase.zip', public + config)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out', type=Path, default=ROOT, nargs='?')
    parser.add_argument('--zip', action='store_true')
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    build_html(args.out)
    if args.zip:
        build_archives(args.out)
