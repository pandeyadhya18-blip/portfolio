from html.parser import HTMLParser
from pathlib import Path
import re, json
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        for key in ('href','src'):
            if key in a:self.refs.append(a[key])
page=Page()
page.feed((root/'index.html').read_text(encoding='utf-8-sig'))
assert len(page.ids)==len(set(page.ids)), 'Duplicate HTML IDs'
for ref in page.refs:
    if ref.startswith('#'):
        assert ref[1:] in page.ids, 'Missing anchor '+ref
    elif not re.match(r'^(https?:|mailto:|data:)',ref):
        assert (root/urlsplit(ref).path).is_file(), 'Missing file '+ref
js=(root/'app.js').read_text(encoding='utf-8-sig')
for id in re.findall(r"\$\('([^']+)'\)",js):
    assert id in page.ids, 'Missing JS target '+id
css=(root/'styles.css').read_text(encoding='utf-8-sig')
for asset in re.findall(r'url\("([^"]+)"\)',css):
    assert (root/asset).is_file(), 'Missing CSS asset '+asset
assert len(json.loads((root/'faq.json').read_text(encoding='utf-8-sig'))) >= 1
for width in (360,768,1440):
    breakpoints=[int(x) for x in re.findall(r'@media\(min-width:(\d+)px\)',css)]
    print('CSS breakpoint coverage',width, [b for b in breakpoints if width>=b])
print('PASS HTML anchors, local assets, JS targets, fonts and FAQ')
