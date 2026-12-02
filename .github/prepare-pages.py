import hashlib
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

from PIL import Image, ImageOps

root = Path.cwd()
output = root / '_site'
output.mkdir()
files = [Path(p) for p in subprocess.check_output(
    ['git', 'ls-files', '-z'], text=True
).split('\0') if p and (Path(p).parent == Path('.') or p.startswith('.well-known/'))]
protected = set()


class MaskSources(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'img' and 'data-color-preview' in attrs and attrs.get('src'):
            protected.add(Path(unquote(attrs['src'])))


for path in files:
    if path.suffix == '.html':
        html = path.read_text(encoding='utf-8')
        if 'src="background-color.js"' in html:
            MaskSources().feed(html)

revision = hashlib.sha256(Path('customizer.js').read_bytes()).hexdigest()[:12]
for path in files:
    target = output / path
    target.parent.mkdir(parents=True, exist_ok=True)
    if path.suffix == '.html':
        html = path.read_text(encoding='utf-8')
        target.write_text(html.replace('customizer.js?v=borders-1', f'customizer.js?v={revision}'), encoding='utf-8')
    elif path.suffix.lower() in {'.png', '.jpg', '.jpeg'} and path not in protected:
        with Image.open(path) as original:
            image = ImageOps.exif_transpose(original)
            if max(image.size) <= 1800:
                shutil.copyfile(path, target)
                continue
            if image.mode == 'P':
                image = image.convert('RGBA' if 'transparency' in image.info else 'RGB')
            image.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
            options = {'icc_profile': image.info['icc_profile']} if image.info.get('icc_profile') else {}
            if original.format == 'JPEG':
                options.update(quality=90, optimize=True)
            image.save(target, format=original.format, **options)
    else:
        shutil.copyfile(path, target)

total = sum(path.stat().st_size for path in output.rglob('*') if path.is_file())
print(f'Prepared {len(files)} files ({total:,} bytes) for GitHub Pages.')
if total >= 1_000_000_000:
    raise SystemExit('Published site exceeds the GitHub Pages size limit.')
