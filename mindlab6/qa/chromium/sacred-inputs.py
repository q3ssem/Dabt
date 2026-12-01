import hashlib
import json
import os
import re
import shutil
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

def extract(row, part, expected, target, seen, runner_root):
    puzzle_id = row['id']
    link_key = puzzle_id if part is None else f'{puzzle_id}/{part}'
    url = links.get(link_key)
    archive_path = runner_root / (link_key.replace('/', '-') + '.zip')
    parsed = urllib.parse.urlsplit(url or '')
    if parsed.scheme != 'https' or not re.fullmatch(r'sdmntpr[a-z0-9]*\.oaiusercontent\.com', parsed.hostname or ''):
        raise ValueError('missing or invalid private package link')
    try:
        digest = hashlib.sha256()
        with urllib.request.urlopen(url, timeout=55) as response, archive_path.open('wb') as output:
            final = urllib.parse.urlsplit(response.geturl())
            if final.scheme != 'https' or not re.fullmatch(r'sdmntpr[a-z0-9]*\.oaiusercontent\.com', final.hostname or ''):
                raise ValueError('unexpected download destination')
            size = 0
            while chunk := response.read(1024 * 1024):
                size += len(chunk)
                if size > 400 * 1024 * 1024:
                    raise ValueError('compressed package exceeds runner limit')
                digest.update(chunk)
                output.write(chunk)
        if digest.hexdigest() != expected:
            raise ValueError(f'SHA-256 mismatch for package part {part or 1}')
        with ZipFile(archive_path) as package:
            members = package.infolist()
            if sum(member.file_size for member in members) > 900 * 1024 * 1024:
                raise ValueError('expanded package exceeds runner limit')
            for item in members:
                path = PurePosixPath(item.filename)
                if path.is_absolute() or '..' in path.parts or chr(92) in item.filename or (item.external_attr >> 16) & 0o170000 == 0o120000:
                    raise ValueError('archive contains unsafe paths')
                if item.is_dir():
                    continue
                key = item.filename.casefold()
                if key in seen:
                    raise ValueError('archive has colliding paths')
                seen.add(key)
            package.extractall(target)
        return digest.hexdigest()
    finally:
        archive_path.unlink(missing_ok=True)

def prepare(row):
    puzzle_id = row['id']
    root = Path(os.environ['SACRED_FIXTURES'])
    target = root / puzzle_id
    result = {key: row[key] for key in ('id', 'entry')}
    result['sha256'] = row.get('sha256') or [part['sha256'] for part in row['parts']]
    seen = set()
    try:
        if 'parts' in row:
            result['actualSha256'] = [
                extract(row, index, part['sha256'], target, seen, root)
                for index, part in enumerate(row['parts'], 1)
            ]
        else:
            result['actualSha256'] = extract(row, None, row['sha256'], target, seen, root)
        entry = PurePosixPath(row['entry'])
        if entry.is_absolute() or '..' in entry.parts or not (target / entry).is_file():
            raise ValueError('original entry is absent')
        result['inputStatus'] = 'SHA256_VERIFIED'
    except Exception as error:
        # A transport error must not disclose a signed URL in artifacts or logs.
        result['inputStatus'] = 'BLOCKED_INPUT'
        result['reason'] = str(error) if isinstance(error, ValueError) else type(error).__name__
        if isinstance(error, urllib.error.HTTPError):
            result['httpStatus'] = error.code
        shutil.rmtree(target, ignore_errors=True)
    return result

catalog = json.loads(Path(os.environ['SACRED_CATALOG']).read_text())
links = json.loads(os.environ['SACRED_LINKS'])
if len({row['id'] for row in catalog}) != len(catalog) or any(not re.fullmatch(r'pz_[a-z0-9_]+', row['id']) for row in catalog):
    raise SystemExit('Catalog must identify unique puzzle IDs')
with ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(prepare, catalog))
Path(os.environ['SACRED_EVIDENCE'], 'inputs.json').write_text(json.dumps(results, indent=2) + '\n')
print(json.dumps([{key: row[key] for key in ('id', 'inputStatus')} for row in results]))
