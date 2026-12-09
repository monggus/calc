#!/usr/bin/env python3
"""페이지마다 App Store 캠페인 링크(pt·ct)를 붙인다. 여러 번 돌려도 같다.
사용: python3 scripts/campaign.py <제공자 토큰 pt>
ct 는 web-<페이지> (첫 화면은 web-home). App Store Connect → 앱 분석 → 획득 → 캠페인에서 ct 별로 보인다."""
import re, sys, pathlib
if len(sys.argv) != 2 or not sys.argv[1].isdigit():
    sys.exit("사용: python3 scripts/campaign.py <숫자로 된 pt>")
pt = sys.argv[1]
root = pathlib.Path(__file__).resolve().parent.parent
link = re.compile(r'https://apps\.apple\.com/kr/app/(?:apple-store/)?id(\d+)(?:\?[^"\']*)?')
for page in sorted(root.glob('**/index.html')):
    rel = page.relative_to(root)
    if rel.parts[0] in ('tests', 'scripts'): continue
    ct = 'web-' + (rel.parts[0] if len(rel.parts) > 1 else 'home')
    s = page.read_text(encoding='utf-8')
    new, n = link.subn(lambda m: f'https://apps.apple.com/kr/app/apple-store/id{m.group(1)}?pt={pt}&ct={ct}&mt=8', s)
    if n:
        page.write_text(new, encoding='utf-8')
    print(f'{rel}: 링크 {n}개 → ct={ct}')
