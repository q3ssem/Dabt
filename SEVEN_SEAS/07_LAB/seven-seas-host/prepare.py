"""Materialize only reviewed runtime files from the immutable R03 ZIP into the lab."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path, PurePosixPath
import json
import re
from zipfile import ZipFile

EXPECTED = 'a2df5753671431b1aee0a6e8026b53e099e87c411c82af985db075dc3313630d'
ROOT = Path(__file__).resolve().parent
PREFIXES = {
    'B01': 'B01/B01/', 'B02': 'B02/B02/', 'B03': 'B03/',
    'B04': 'B04/B04/', 'B05': 'B05/SEVEN_SEAS_OMEGA_REBUILD/',
    'B06': 'B06/B06_R02/', 'B07': 'B07/',
}
STYLES = {'B01':'style.css', 'B02':'09_LAB/B02/style.css', 'B03':'09_LAB/B03/style.css',
          'B04':'style.css','B05':'09_LAB/B05/style.css','B06':'style.css','B07':'style.css'}
ART = ('01-coral','02-fog','03-sand','04-ice','05-storm','06-shadow','07-dawn')
MIME_RUNTIME = {'.js','.json','.webp','.png','.wav'}

def write(root, path, content):
    full = root/path
    full.parent.mkdir(parents=True, exist_ok=True)
    full.write_bytes(content)

def metadata(text, name):
    start = text.index('[' ,text.index(name))
    return json.JSONDecoder().raw_decode(text[start:])[0]

def prepare(archive):
    if sha256(archive.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError('R03 archive SHA-256 does not match the independent audit')
    target = ROOT/'workshop'
    with ZipFile(archive) as z:
        names = z.namelist()
        if len(set(names)) != len(names):
            raise ValueError('duplicate archive paths')
        for name in names:
            posix = PurePosixPath(name)
            if posix.is_absolute() or '..' in posix.parts or '\\' in name:
                raise ValueError(f'unsafe archive path: {name}')
        for batch, prefix in PREFIXES.items():
            base = target/batch
            for name in names:
                if not name.startswith(prefix) or name.endswith('/'):
                    continue
                path = PurePosixPath(name[len(prefix):])
                first = path.parts[0]
                if 'tests' in path.parts or path.suffix not in MIME_RUNTIME:
                    continue
                if first in {'03_PUZZLE_PACKAGES','02_STORY_REFERENCE','04_ICONS_TRANSPARENT','05_ART_ASSETS','audio','shared'}:
                    if path.suffix=='.png' and (first=='05_ART_ASSETS' or (first=='04_ICONS_TRANSPARENT' and batch!='B04')):
                        continue
                elif batch=='B01' and str(path) in {'driver.js','assets.js','story.js','session.js'}:
                    pass
                elif batch=='B03' and str(path).startswith('09_LAB/B03/audio/'):
                    pass
                else:
                    continue
                write(base, path, z.read(name))
            if batch == 'B02':
                relative = PurePosixPath('03_PUZZLE_PACKAGES/shared/driver.js')
                driver = (base/relative).read_text()
                start = driver.index('root.innerHTML=view.render')
                end = driver.index(';}}}',start) + 1
                driver = driver[:start] + r'''root.innerHTML=view.render(state,{mode}).replace(/src="\.\.\/\.\.\/02_STORY_REFERENCE\/art\/([^"]+)"/g,(_,file)=>'src="'+new URL('../../02_STORY_REFERENCE/art/'+file,import.meta.url).href+'"');''' + driver[end+1:]
                write(base,relative,driver.encode())
            if batch == 'B07':
                relative = PurePosixPath('03_PUZZLE_PACKAGES/B07/sea7_20/view.js')
                view = (base/relative).read_text()
                write(base,relative,("import {checks,won} from './engine.js';\n"+view).encode())
                page=z.read(prefix+'09_LAB/B07/index.html').decode()
                css=page.split('<style>',1)[1].split('</style>',1)[0]
            else:
                css=z.read(prefix+STYLES[batch]).decode()
            css=re.sub(r':root\b', ':host',css)
            write(base,PurePosixPath(STYLES[batch]),css.encode())
        raw3=z.read(PREFIXES['B03']+'09_LAB/B03/bundle.js').decode()
        raw4=z.read(PREFIXES['B04']+'app.js').decode()
        ice = re.findall(r"\{id:'(sea7_\d+)',n:'\d+',name:'([^']+)',leader:'([^']+)',intro:'([^']+)',effect:'([^']+)'\}",raw4)
        if len(ice)!=3:
            raise ValueError('missing B04 story')
        ice = [dict(zip(('id','name','leader','intro','outcome'), item)) for item in ice]
        for batch,data in [('B03',metadata(raw3,'const levels=')),('B04',ice)]:
            write(target/batch,PurePosixPath('story.json'),json.dumps(data,ensure_ascii=False).encode())
        for i,key in enumerate(ART,1):
            canonical=f'art/{key}.webp'
            write(target,PurePosixPath(canonical),z.read(canonical))
        for name in ('rawaa','nuha','ward'):
            write(target,PurePosixPath(f'art/{name}.webp'),
                  z.read(PREFIXES['B06']+f'02_STORY_REFERENCE/B06/art/{name}.webp'))
    print('R03 verified and lab dependencies materialized')

if __name__ == '__main__':
    parser=ArgumentParser()
    parser.add_argument('archive',type=Path)
    prepare(parser.parse_args().archive)
