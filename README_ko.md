<div align="center">

[English](README.md) · 한국어 · [简体中文](README_zh.md)

<img src="assets/readme/avatar.webp" width="96" height="96" alt="Game-Anything 로고">

<h1>Game-Anything: 게임으로 플레이하고, 무엇이든 배우세요</h1>

<p><strong>배우고 싶은 모든 주제를 AI와 함께 인터랙티브 게임으로 만듭니다.</strong></p>

<p><em>이 포크는 한국어(<code>ko</code>)를 기본 언어로 설정하고 한국어 타이포그래피·UI/UX를 적용한 버전입니다. 영어(<code>en</code>)와 중국어 간체(<code>zh-CN</code>)도 그대로 전환할 수 있습니다.</em></p>

</div>

## 한국어 UI/UX 포크 특징

- **한국어 기본 지원 (`ko`)**: GameHub, 16개 공식 런치 게임, 7개 엔진 스타터 템플릿이 기본으로 한국어(`ko`)로 열립니다.
- **3개 언어 실시간 전환**: 모든 게임과 GameHub에서 `한국어` · `English` · `简体中文`을 전환하거나 URL에 `?lang=ko`, `?lang=en`, `?lang=zh-CN`을 지정할 수 있습니다.
- **한국어 가독성 최적화**: `Pretendard` / 시스템 한글 산세리프 폰트 스택, `word-break: keep-all`, 한글 기울임체 제거, WCAG AA+ 대비 및 44px 이상 터치 타깃을 적용했습니다.

## 플레이하며 배우기

Game-Anything은 단순한 객관식 퀴즈가 아니라, 해당 분야의 실제 규칙이 게임 메커니즘에 직접 녹아든 환경에서 의사결정을 통해 학습합니다.

- **결정으로 배우기**: 암기 대신 실제 규칙을 적용해 문제를 해결합니다.
- **즉각적인 피드백**: 선택의 결과를 화면과 수치로 바로 확인합니다.
- **반복 플레이로 개선**: 전략을 수정하고 다시 도전하며 원리를 체득합니다.
- **AI 에이전트와 동일한 규칙**: 사람이 플레이하는 게임 그대로 AI 에이전트도 같은 규칙·시드·보상으로 훈련할 수 있습니다.

## 16개 공식 런치 게임 (GameHub)

| 분야 | 게임 폴더 | 학습 주제 |
| --- | --- | --- |
| **AI·컴퓨터과학** | `games/sorter` | 정렬·탐색 알고리즘 (비교 횟수, n log n 하한, 계수 정렬, 이진 탐색) |
| **교통·도시공학** | `games/traffic` | 교통신호 제어 (최적 주기, 포화 교통류율, 녹색시간 배분, 연동, 대기행렬) |
| **물리·공학** | `games/bridge` | 평면 트러스 정역학 (절점법, 인장 케이블, 오일러 좌굴) |
| **물리·공학** | `games/circuits` | 전기 회로 (옴·키르히호프 법칙, 직·병렬 연결, 퓨즈 용량) |
| **물리·공학** | `games/orbit` | 궤도 역학 (호만 전이, 이심률, 델타-V 예산) |
| **물리·공학** | `games/glider` | 글라이더 비행 (열상승기류 상승, 최적 순항 속도) |
| **생명과학·의학** | `games/ecology` | 개체군 생태학 (포식자-피식자 역학, 10% 영양 단계 법칙, 환경 수용력) |
| **생명과학·의학** | `games/genetics` | 멘델 유전학 (분리·독립의 법칙, 불완전 우성, 검정교배, 연관·재조합) |
| **생명과학·의학** | `games/pharma` | 약동학 (반감기, 축적·항정 상태, 부하 용량, 신기능 용량 조절) |
| **생명과학·의학** | `games/triage` | 성인 응급실 5단계 중증도 분류 (ESI v5) |
| **화학·재료** | `games/reaction` | 화학 양론 (반응식 계수 맞추기, 한계 반응물, 수득률) |
| **지구과학·기상** | `games/weather` | 기상 예보 (전선, 기압 경향, 구름 분류, 풍향 변화, 복사 안개) |
| **법학·사회과학** | `games/objection` | 미국 연방 법정 증거 규칙 (FRE) |
| **언어·문자학** | `games/hanzi` | 한자 구조 (뜻부·소리부, 상형·회의·형성 원리) |
| **음악·예술** | `games/harmony` | 기능 화성학 (으뜸·버금딸림·딸림 화음, 종지법, 성부 진행) |
| **경제·경영** | `games/monetary` | 통화 정책 (테일러 준칙, 필립스 곡선, 정책 시차, 선제 안내) |

## 빠른 시작

Node.js 20.10 이상이 필요합니다.

```sh
git clone https://github.com/cskwork/Game-Anything.git game-anything
cd game-anything
npm install
npx playwright install chromium
```

### 로컬에서 GameHub 열기

```sh
node harness/cli/ga.mjs hub --root .
```

### 개별 게임 바로 실행하기

```sh
node harness/cli/ga.mjs serve games/sorter
```

기본으로 한국어(`?lang=ko`)가 열리며, URL에 `?lang=en` 또는 `?lang=zh-CN`을 붙이거나 화면의 언어 버튼으로 전환할 수 있습니다.

## 주요 CLI 명령어

| 명령어 | 설명 |
| --- | --- |
| `node harness/cli/ga.mjs hub --root .` | 로컬 GameHub 카탈로그 서버 실행 |
| `node harness/cli/ga.mjs serve <dir>` | 단일 게임 로컬 미리보기 실행 |
| `node harness/cli/ga.mjs init <dir>` | 엔진·장르 템플릿으로 새 게임 스캐폴딩 |
| `node harness/cli/ga.mjs verify <dir>` | 실행·i18n·레이아웃·규칙·결정성 검증 |
| `node harness/cli/ga.mjs env <dir>` | AI 에이전트 훈련용 JSON Lines / HTTP 환경 실행 |

## 라이선스

이 프로젝트는 [MIT License](LICENSE)를 따릅니다. 번들된 서드파티 구성 요소의 라이선스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)를 참고하세요.
