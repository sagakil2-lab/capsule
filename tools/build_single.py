#!/usr/bin/env python3
"""폴더 버전을 미리보기용 단일 HTML 파일 하나로 묶습니다.

사용법 (저장소 루트에서):
  python3 tools/build_single.py                      # dist/capsule_chronicle.html 생성
  python3 tools/build_single.py --audio-dir 경로      # 같은 이름의 가벼운 음원으로 바꿔 넣기
표준 라이브러리만 사용합니다.
"""
import argparse, base64, json, mimetypes, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIME = {'.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
        '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg'}

def data_uri(path):
    ext = os.path.splitext(path)[1].lower()
    mime = MIME.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream'
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())

def inline_assets(obj, audio_dir, key=None):
    if isinstance(obj, dict):
        return {k: inline_assets(v, audio_dir, k) for k, v in obj.items()}
    if isinstance(obj, list):
        return [inline_assets(v, audio_dir) for v in obj]
    if isinstance(obj, str) and obj.startswith('assets/'):
        if audio_dir and key and obj.startswith('assets/sound/'):
            for f in os.listdir(audio_dir):
                if os.path.splitext(f)[0] == key:
                    return data_uri(os.path.join(audio_dir, f))
        return data_uri(os.path.join(ROOT, obj))
    return obj

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--audio-dir', help='같은 이름(키)의 가벼운 음원 폴더')
    ap.add_argument('--out', default=os.path.join(ROOT, 'dist', 'capsule_chronicle.html'))
    a = ap.parse_args()
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    css = open(os.path.join(ROOT, 'css', 'style.css'), encoding='utf-8').read()
    html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '</style>')
    parts = []
    for src in re.findall(r'<script src="([^"]+)"></script>', html):
        code = open(os.path.join(ROOT, src), encoding='utf-8').read()
        m = re.search(r'const (\w+)=', code)
        if src.startswith('js/data/') and m and not src.endswith('i18n.js'):
            obj, _ = json.JSONDecoder().raw_decode(code, m.end())
            code = 'const %s=%s;\n' % (m.group(1), json.dumps(inline_assets(obj, a.audio_dir), separators=(',', ':')))
        parts.append(code)
    html = re.sub(r'(<script src="[^"]+"></script>\n?)+', lambda _: '<script>\n' + '\n'.join(parts) + '</script>\n', html, count=1)
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    open(a.out, 'w', encoding='utf-8').write(html)
    print('완료:', a.out, round(os.path.getsize(a.out) / 1e6, 2), 'MB')

if __name__ == '__main__':
    main()
