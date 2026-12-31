#!/usr/bin/env python3
"""Start a new miniature world: copies the engine and the starter town into a new folder.
   python3 start.py my-world --name "Space Port" [--short SPC]"""
import argparse, pathlib, re, shutil, sys

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('folder'); ap.add_argument('--name', required=True, help='the name shown on screen')
ap.add_argument('--short', help='up to 3 letters for the dock'); a = ap.parse_args()

here = pathlib.Path(__file__).resolve()
kit = next((d for p in here.parents for d in (p / 'kit', p) if (d / 'js/engine/stage.js').is_file()), None)
if not kit: sys.exit('The engine is missing. Install the whole plugin, not only this skill folder.')
if not re.fullmatch(r"[A-Za-z][A-Za-z ]{0,17}", a.name): sys.exit('Name: up to 18 letters and spaces, A to Z. The title lettering has no other signs.')
id_ = re.sub(r' +', '-', a.name.strip().lower()); short = (a.short or a.name.replace(' ', '')[:3]).upper()[:3]
if id_ in ('index', 'starter'): sys.exit('Choose another name.')
out = pathlib.Path(a.folder).expanduser().resolve()
if out.exists() and any(out.iterdir()): sys.exit(f'{out} already has files in it. Choose a new folder.')

read = lambda p: (kit / p).read_text(encoding='utf-8')
def write(p, s): (out / p).parent.mkdir(parents=True, exist_ok=True); (out / p).write_text(s, encoding='utf-8')
def swap(s, old, new):
    if old not in s: sys.exit(f'The engine changed: "{old}" was not found. Update start.py.')
    return s.replace(old, new)

# only the engine files that the starter town really uses
todo, used = ['js/main.js', 'js/cities/starter.js'], set()
while todo:
    p = todo.pop()
    if p in used: continue
    used.add(p)
    for m in re.findall(r"""(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]""", read(p)):
        q = (kit / p).parent.joinpath(m).resolve().relative_to(kit.resolve()).as_posix()
        if q != 'js/cities/index.js': todo.append(q)
for p in used - {'js/main.js', 'js/cities/starter.js'}: write(p, read(p))

town = swap(swap(read('js/cities/starter.js'), "id: 'starter'", f"id: '{id_}'"), "title: 'Starter'", f"title: '{a.name.strip()}'")
write(f'js/cities/{id_}.js', town)
write('js/cities/index.js', "/* CITIES: one line for each place in the dock */\nexport const CITIES = [\n"
      f"  {{ id: '{id_}', name: '{a.name.strip()}', short: '{short}', load: () => import('./{id_}.js') }}\n];\n")
write('js/main.js', swap(read('js/main.js'), "'paris'", f"'{id_}'"))
html = swap(read('index.html'), 'js/cities/paris.js', f'js/cities/{id_}.js')
html = swap(html, '<title>Christmas cities</title>', f'<title>{a.name.strip()}</title>')
html = re.sub(r'(<meta name="claude:search" content=")[^"]*', lambda m: m[1] + f'{a.name.strip()}: an interactive 3D miniature world on a cut-away block of earth. Pick the weather, drag to turn, pinch to zoom, swipe to move.', html)
write('index.html', html)
for p in ('css/style.css', 'docs/BUILD-A-CITY.md', 'tools/minis.js', 'LICENSE'): write(p, read(p))
(out / 'minis').mkdir(exist_ok=True); shutil.copy(kit / 'minis/starter.webp', out / f'minis/{id_}.webp')
print(f'Ready: {out}\nThe place to edit: js/cities/{id_}.js\nRun: cd "{out}" && python3 -m http.server 4173')
