# 캡슐 크로니클 · 별빛 원정대

캡슐 뽑기 · 합성 · 전직 자동전투 로그라이트 (HTML5). 빌드 도구 없이 정적 파일만으로 실행됩니다.

## 바로 실행하기

이미지·사운드를 파일로 불러오기 때문에 `index.html`을 더블클릭하면 일부 기능(효과음 미리 불러오기 등)이 제한될 수 있습니다. 로컬 웹서버로 여는 것을 권장합니다.

```bash
cd capsule_chronicle
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## GitHub Pages로 테스트하기

1. 이 폴더 내용을 저장소 루트에 올립니다 (`index.html`이 루트에 오도록).
2. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, 브랜치 `main` / 폴더 `/ (root)`로 지정합니다.
3. 잠시 후 `https://<아이디>.github.io/<저장소>/` 에서 실행됩니다.

`.nojekyll` 파일은 GitHub Pages가 파일을 가공하지 않도록 넣어 둔 것이니 지우지 마세요.

## 폴더 구조

```
index.html              진입점 (스크립트 로드 순서가 중요합니다)
css/style.css           전체 스타일
js/data/                에셋 경로 목록과 번역 사전 (게임 코드보다 먼저 로드)
  art.js                배경·UI·전직 캐릭터 이미지 경로 (ARTD)
  heroes.js             1단계 영웅 애니메이션 프레임 (SPRD)
  enemies.js            적·보스 애니메이션 프레임 (ESPRD)
  fx.js                 이펙트 6프레임 (FXD)
  sound.js              효과음·배경음 경로 (SNDD)
  i18n.js               한국어 → 영어 사전 (I18N)
  skills.js             계통 전용 스킬 · 전직 단계별 개별 스킬 (PSK) — 동작은 08_battle.js pathSkill/ultSkill
  class_norm.js         스프라이트 프레임 크기·발 위치 보정표 (자동 생성) — 프레임마다 키가 달라 흔들리는 것을 03_art.js drawSprHero에서 맞춤
js/00_core.js           설정값(CFG), 직업·테마·적 데이터
js/01_state.js          세이브, 전직 트리, 장비·합성 규칙
js/02_media.js          에셋 불러오기, 오디오
js/03_art.js            캐릭터·적 그리기, 이펙트
js/04_ui.js             공통 UI, 타이틀, 스토리, 메인
js/05_systems.js        화면 설정, 단축키, 툴팁, 튜토리얼, 언어
js/06_run.js            원정 화면, 뽑기 기계, 카드, 길 선택, 상인
js/07_menus.js          도감, 성장(스킬트리·유물), 장비, 상점, 설정 화면
js/08_battle.js         전투, 적 역할, 보스 스킬, 전투 통계
js/09_boot.js           메인 루프, 시작
assets/img/             배경·UI·전직 캐릭터 이미지
assets/sprites/         영웅·적 애니메이션 프레임
assets/fx/              이펙트 프레임
assets/sound/sfx/       효과음 원본
assets/sound/bgm/       배경음·징글 원본
tools/build_single.py   미리보기용 단일 HTML 만들기
```

모든 JS는 일반 `<script>`로 순서대로 로드되며 전역 범위를 공유합니다. 파일을 추가할 때는 `index.html`의 순서에 맞춰 넣어 주세요.

## 에셋 교체·추가

- **같은 이름으로 교체**: `assets/` 안의 파일을 같은 이름·형식으로 덮어쓰면 됩니다.
- **형식이 바뀌는 경우** (예: `.wav` → `.mp3`): `js/data/` 안의 해당 경로도 함께 고칩니다.
- **새 효과음**: `assets/sound/sfx/`에 넣고 `js/data/sound.js`에 `"키":"assets/sound/sfx/파일"`을 추가합니다. 키 이름은 게임의 `sfx('키')` 호출과 같아야 합니다.
- **대화 초상·캡슐 더미** (v32부터 포함, `js/data/art.js`에 등록됨 · 교체하려면 같은 이름 .webp로 덮어쓰기):
  - `assets/img/por_miyo.webp` 미오 대화 초상 · `assets/img/por_miyo_tut.webp` 튜토리얼 안내용 미오
  - `assets/img/por_you.webp` 지휘관 대화 초상 · `assets/img/por_nox.webp` 녹스 대화 초상
  - `assets/img/main_capsules.webp` 스테이지 선택 화면의 캡슐 더미
- **로딩 화면 그림** (선택 · 없으면 타이틀 배경과 기본 막대 사용): `assets/img/`에 `loading_bg`, `loading_logo`, `loading_bar`, `loading_fill`, `loading_capsule` (.webp 또는 .png)을 넣으면 자동 사용
- 게임 안 **설정 → 에셋 불러오기**로 넣은 파일은 브라우저 저장소(IndexedDB)에만 저장되고, 이 폴더에는 반영되지 않습니다.

## 단일 HTML 미리보기 만들기

```bash
python3 tools/build_single.py                       # dist/capsule_chronicle.html
python3 tools/build_single.py --audio-dir 가벼운음원폴더
```

원본 음원(약 19MB)을 그대로 넣으면 파일이 커지므로, 미리보기용으로는 같은 이름의 압축 음원 폴더를 지정하는 것을 권장합니다.

## 단축키

`Space` 전투 시작 · `R` 뽑기 · `1/2/3` 속도 · `A/B` 길 선택 · `E` 장비 자동 · `S` 지난 전투 통계 · `Enter` 다음 · `Esc` 닫기/뒤로 · `F11` 전체화면

## 데스크톱(스팀) 버전 연결 지점

`window.capsuleNative.setResolution(w, h)`가 있으면 설정의 해상도 변경이 호출합니다. Electron/Tauri 래퍼에서 이 함수를 노출하면 됩니다.

## 스팀 상점 이미지 (`steam_store/`)

게임에서 읽지 않는 상점 등록용 이미지입니다. 파일 이름에 Steamworks 규격 크기를 붙였습니다.
`_임시`가 붙은 메인 캡슐은 헤더 그림을 잘라 만든 대체본이므로 정식 이미지로 교체하세요.
로고는 엠블럼만 있으니 게임 이름 글자를 얹어 사용하세요.

## 미리보기 단일 파일 용량 옵션

`tools/build_single.py`의 `--sprite-scale`, `--fx-scale`, `--portrait-scale`은 미리보기 파일만 작게 만들기 위한 옵션입니다 (Pillow 필요). 폴더 버전에는 영향이 없습니다.

## 밸런스 조정 (js/00_core.js `CFG`)

| 값 | 의미 | 현재 |
|---|---|---|
| `enemyGrowth` / `lateGrowth` / `abyssGrowth` | 스테이지당 적 강화 배율 (1~15 / 16~30 / 심연 31~) | 1.36 / 1.30 / 1.22 |
| `eBase` / `midEase` | 적 기본 배율 (1·2스테이지 ×0.8·×0.9) / 5스테이지 이후 추가 배율 | 1.6 / 1.00 |
| `wallK` | 초반 벽: 스테이지별 적 추가 배율 (3스테이지부터 메타 성장 필요, 8스테이지부터 1) | 1, 1, 1.5, 1.45, 1.3, 1.15, 1.05, 1 |
| `eHp` · `eAtk` | 적 체력 · 공격력 배율 (1 = 원래 값, 낮출수록 쉬움) | 0.85 · 0.85 |
| `startPulls` / `startPullsAdd` / `startPullsMax` | 원정 시작 금화 = 뽑기 몇 회분 (스테이지마다 증가) | 4회 + 0.2회/스테이지, 최대 10회 |
| `winPulls` / `winPullsAdd` / `winPullsMax` | 라운드 승리 금화 = 뽑기 몇 회분 | 2회 + 0.05회/스테이지, 최대 4회 |
| `tierEvery` | 소환 기본 단계가 오르는 간격 (최대 8단계) | 4 |
| `resGrowth` | 별빛 공명: 같은 소환 단계 구간 안에서 스테이지마다 영웅 능력치 배율 | 1.2 |
| `metaExp` | 클리어 골드가 스테이지 배율의 몇 제곱으로 늘어나는지 (낮을수록 후반 골드가 덜 불어남) | 0.8 |
| `treeG` | 스킬트리 노드의 레벨당 비용 배율 | 2.1 |

- 스킬트리 36노드(+30스테이지 후 무한 노드 '별의 각인')는 `js/07_menus.js`의 `TREE_N`, 유물 42종은 `RELICS`.
- 전직 계통 성향은 `PROF`, SSR 특성은 `TRAITS` (`js/00_core.js`).
- 31스테이지부터는 '심연 원정'(끝없는 층)입니다.
