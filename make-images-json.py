"""Builds images.json (and small thumbnails) for the Jimothy Gallery.

Run by the GitHub Action on every push to images/, or by hand inside the repo:
    pip install pillow      (optional: without it, no thumbnails are made)
    python3 make-images-json.py

* Newest photos first (by the date each file was added to git).
* Thumbnails (480 px wide) go to images/thumbs/ so the gallery loads fast.
* Optional captions: create captions.json like {"IMG_001.jpg": "Jimothy at the bay"}
  and they become the photo's alt text and lightbox caption.
"""
import json, os, re, subprocess

IMG = re.compile(r'\.(jpe?g|png|webp|gif)$', re.I)
THUMB_DIR = os.path.join('images', 'thumbs')
THUMB_W = 480

try:
    from PIL import Image, ImageOps
except ImportError:
    Image = None


def added_time(path):
    """Unix time the file was first committed (falls back to file mtime)."""
    try:
        out = subprocess.run(
            ['git', 'log', '--diff-filter=A', '--follow', '--format=%ct', '--', path],
            capture_output=True, text=True, check=True).stdout.split()
        if out:
            return int(out[-1])
    except Exception:
        pass
    return int(os.path.getmtime(path))


def make_thumb(name):
    stem = os.path.splitext(name)[0]
    thumb_name = 'thumbs/' + stem + '.jpg'
    dest = os.path.join('images', thumb_name)
    src = os.path.join('images', name)
    if not Image:
        return ''
    if os.path.exists(dest) and os.path.getmtime(dest) >= os.path.getmtime(src):
        return thumb_name
    try:
        os.makedirs(THUMB_DIR, exist_ok=True)
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            im.thumbnail((THUMB_W, THUMB_W * 2))
            im.convert('RGB').save(dest, 'JPEG', quality=80, optimize=True)
        return thumb_name
    except Exception as e:
        print('thumbnail failed for', name, e)
        return ''


captions = {}
if os.path.exists('captions.json'):
    with open('captions.json', encoding='utf-8') as fh:
        captions = json.load(fh)

names = [f for f in os.listdir('images')
         if os.path.isfile(os.path.join('images', f)) and IMG.search(f)]
names.sort(key=lambda f: (-added_time(os.path.join('images', f)), f))

items = []
for n in names:
    item = {'file': n}
    t = make_thumb(n)
    if t:
        item['thumb'] = t
    if captions.get(n):
        item['alt'] = captions[n]
    items.append(item)

with open('images.json', 'w', encoding='utf-8') as fh:
    json.dump({'images': items}, fh, indent=1, ensure_ascii=False)
    fh.write('\n')
print(len(items), 'images listed')
