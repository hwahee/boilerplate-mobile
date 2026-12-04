# boilerplate-mobile

웹 풀스택 보일러플레이트 [hwahee/boilerplate](https://github.com/hwahee/boilerplate)에 **Expo(React Native)
앱**을 얹은 모바일 보일러플레이트입니다. 웹 클라이언트와 iOS·Android 앱이 같은 서버와 같은 계약(`src/shared`)을
씁니다. 이 저장소도 보일러플레이트라서, 앱이 필요한 서비스가 여기서 출발합니다(다운스트림).

이 문서는 **이 저장소에만 있는 것**을 다룹니다. 서버·웹 클라이언트의 구조, 아키텍처 결정, 공통 기능(인증, 채팅,
파일 업로드, i18n 등)은 [업스트림 README](https://github.com/hwahee/boilerplate#readme)를 보세요. 코드에서 그 설명은 그대로 맞습니다.

> TODO: 이 저장소에서 출발한 서비스가 있다면 목록(저장소, 담당)을 적습니다.

## 이 저장소에만 있는 것

| 위치                                              | 내용                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `apps/mobile/`                                    | Expo 앱(iOS·Android, 휴대폰 전용, 웹 타깃 없음). Expo SDK 58 · React Native 0.88 · React 19 |
| `capsule/`                                        | Bixby Capsule — 삼성 클라우드에서 도는 별도 프로젝트                                        |
| `src/shared/voice/`                               | 음성 명령 카탈로그(Siri·Bixby·Google Assistant 공통), 네이티브 산출물의 원본                |
| `src/shared/domain/`                              | 앱용 계약 추가: `version-policy`, `app-config`, `push-token`, `platform`                    |
| `src/shared/api/cursor-pagination.ts`             | 앱 무한 스크롤용 커서 페이지네이션(웹의 페이지 모드는 그대로)                               |
| `src/server/routes/`                              | 앱용 API 추가(아래 [서버에 더한 API](#서버에-더한-api))                                     |
| `migrations/1001_mobile.sql`                      | 앱 테이블. 업스트림(0000번대)과 겹치지 않게 1000번대를 씀                                   |
| `.github/workflows/native-build.yml`              | EAS 네이티브 빌드(수동 실행, `v*` 태그)                                                     |
| `docs/*-mobile.md`, `docs/release-playbook.md` 등 | 앱 문서(아래 [문서](#문서))                                                                 |

## 시작하기

요구 사항은 업스트림과 같습니다(Bun 1.4.2, Node 24.19.0 — `package.json`의 `engines`). 이 저장소에서는 Expo CLI와
Metro도 Node로 돌기 때문에 앱 개발에도 이 Node 버전을 씁니다.

```bash
bun install               # 루트에서 한 번. 앱 의존성까지 설치되고, README merge 드라이버도 등록됨
bun run db:setup          # 업스트림과 같음 (Postgres 기동 + 마이그레이션)
bun run dev               # API 서버 :3000 — 앱이 붙는 대상
bun run dev:mobile        # Expo 개발 서버 (스테이징 설정은 dev:mobile:staging)
```

- **휴대폰에서 실행**: Expo Go(SDK 58)로 QR을 찍습니다. 휴대폰의 Expo Go가 다른 SDK면 열리지 않습니다.
- **API 주소**: 개발 중에는 앱이 Metro에 접속한 주소의 3000번 포트를 씁니다. 실기기(Wi-Fi)·에뮬레이터·WSL 어디서든
  따로 설정하지 않아도 됩니다. `EXPO_PUBLIC_API_URL`로 덮어쓸 수 있고, `--tunnel`로 띄울 때는 꼭 지정합니다
  (`apps/mobile/src/config/env.ts`).
- **로그인**: `.env.example`은 `AUTH_DRIVER=none`(로그인 없음)입니다. 로그인까지 띄우려면 회원 서버
  ([hwahee/boilerplate-auth](https://github.com/hwahee/boilerplate-auth))를 함께 띄우고 `AUTH_DRIVER=oidc`로
  바꿉니다. 실기기에서는 휴대폰 브라우저가 `PUBLIC_URL`과 `OIDC_ISSUER`에 닿아야 하므로 `localhost` 대신 개발 PC의
  LAN 주소를 씁니다.

> TODO: 이 서비스의 서비스 id(`OIDC_CLIENT_ID`, `https://{id}.hwahee.com`)가 정해지면 적고 `.env.example`을
> `AUTH_DRIVER=oidc`로 바꿉니다.

### 앱 명령

업스트림의 명령은 그대로 있고, 아래가 더해졌습니다.

| 명령                                      | 설명                                                           |
| ----------------------------------------- | -------------------------------------------------------------- |
| `bun run dev:mobile`                      | Expo 개발 서버(`APP_ENV=development`)                          |
| `bun run dev:mobile:staging`              | 스테이징 설정으로 Expo 개발 서버                               |
| `bun run typecheck:mobile`                | 앱만 타입체크(React Native 타입 환경이라 tsconfig가 따로 있음) |
| `bun run voice:generate`                  | 음성 카탈로그에서 Siri·Bixby·Assistant 산출물 생성             |
| `bun run voice:check`                     | 생성된 산출물이 카탈로그와 같은지 확인(CI가 돌림)              |
| `bun run --cwd apps/mobile ios`·`android` | 네이티브 빌드로 실행(`expo run:*`, Xcode·Android SDK 필요)     |

`bun run check`(CI와 같은 검사)에는 앱 타입체크와 `voice:check`도 들어 있습니다. `bun test`는 앱 로직 테스트까지
돌립니다.

## 지원 기기·플랫폼

앱은 **iPhone과 삼성 갤럭시 휴대폰만** 지원합니다(`src/shared/domain/platform.ts`). 웹 타깃, 태블릿 레이아웃,
폴더블 전용 처리는 일부러 두지 않았습니다. 플랫폼을 더하려면 이 정의부터 넓힙니다. 웹 사용자는 웹 클라이언트
(`src/client`)를 씁니다.

## 앱 환경

환경은 `APP_ENV` 하나로 나뉘고, 세 환경의 앱을 한 기기에 함께 설치할 수 있습니다(`apps/mobile/app.config.ts`).

| `APP_ENV`           | 홈 화면 이름   | 딥링크 scheme           | 번들 ID                             | API                               |
| ------------------- | -------------- | ----------------------- | ----------------------------------- | --------------------------------- |
| `development`(기본) | `Boiler (Dev)` | `mobileboilerplate-dev` | `com.example.mobileboilerplate.dev` | Metro 주소의 :3000                |
| `staging`           | `Boiler (Stg)` | `mobileboilerplate-stg` | `com.example.mobileboilerplate.stg` | `https://api-staging.example.com` |
| `production`        | `Boiler`       | `mobileboilerplate`     | `com.example.mobileboilerplate`     | `https://api.example.com`         |

> TODO: 번들 ID(`com.example…`), 스테이징·프로덕션 API 주소, Universal/App Links 도메인(`app.example.com`,
> `LINK_HOST`)은 아직 예시 값입니다. 실제 값이 정해지면 `app.config.ts`와 이 표를 함께 바꿉니다.

- 앱 버전(`version`, semver)은 `app.config.ts` 한 곳에서 정하고, 서버에 `X-App-Version`으로 보냅니다.
  빌드 번호는 EAS가 올립니다(`autoIncrement`).
- 앱 번들은 공개 산출물입니다. 비밀값은 서버에만 두고, 비밀값이 필요한 일은 서버가 대신 합니다.

## 앱이 하는 일

자세한 것은 각 문서에 있습니다. 화면은 할 일(Todos)·설정·로그인과, 개발 빌드에만 있는 디자인 시스템 갤러리입니다.

- **부트와 업데이트**: 원격 설정 → 버전 정책 → (설정으로 켜는) 광고 슬롯 → 진입. 타임아웃이 있어 광고나 네트워크가
  진입을 영원히 막지 못합니다. `minSupportedVersion` 미만이면 강제 업데이트, 그 밖에는 OTA·스토어 선택 업데이트를
  권합니다 — [docs/release-playbook.md](docs/release-playbook.md)
- **원격 설정**: 점검 모드(kill switch), 공지 배너, 기능 플래그, 부트 광고, 폴링 주기. 폴링은 ETag라 대부분
  304이고, 바뀌면 WebSocket(`/ws`)으로 바로 받습니다. 잘못된 값은 키마다 기본값으로 돌아갑니다.
- **오프라인**: TanStack Query 캐시를 기기에 저장해 다시 열면 마지막 데이터를 바로 보여 줍니다. 목록은 커서 무한
  스크롤, 완료 표시·삭제는 먼저 화면에 반영하고 실패하면 되돌리며 이유를 보여 줍니다.
- **로그인**: 휴대폰 브라우저에서 회원 서버의 페이지로 로그인하고 앱 링크(`…://sign-in`)로 돌아옵니다. 브라우저
  쿠키는 앱에 보이지 않으므로 앱이 그 로그인을 서버에서 받아 가고(`/api/auth/app/*`), 이후에는 웹과 같은 세션
  쿠키를 씁니다. 앱은 토큰을 갖지 않습니다. 세션 쿠키라서 앱을 완전히 종료하면 다시 로그인해야 할 수 있습니다.
  게스트는 할 일을 보기만 합니다.
- **푸시**: 기기 토큰 등록과 관리자 브로드캐스트. `PUSH_DRIVER=dry-run`이 기본이라 자격 증명 없이도 흐름 전체가
  돕니다.
- **음성 어시스턴트**: Siri·Bixby·Google Assistant. 무엇을 할 수 있고 사용자가 뭐라고 말하는지는 카탈로그 하나에
  모으고, 네이티브 산출물은 거기서 생성합니다. 앱을 여는 `deeplink`와, 앱 없이 서버가 답하는 `api`
  (`POST /api/voice/:id`, `VOICE_TOKEN`) 두 방식이 있고, 운전 중 핸즈프리가 설계 기준입니다 —
  [docs/voice-assistant.md](docs/voice-assistant.md)
- **디자인**: 웹과 같은 네 스킨(standard·contrast·office·kids, kids는 베타). 토큰 값이 웹 `tokens.css`와 같은지
  테스트가 CSS를 직접 읽어 확인합니다 — [docs/design-skins-mobile.md](docs/design-skins-mobile.md).
  오버레이(Modal·BottomSheet·Sidebar)는 iOS에서 RN `Modal`이 쌓이지 않아 레이어 하나에 그립니다. RN `Modal`을
  직접 쓰지 않습니다 — [docs/overlay-mobile.md](docs/overlay-mobile.md). 색 입력은
  [docs/palette-mobile.md](docs/palette-mobile.md).
- **UI 자동화**: testID 레지스트리와 Maestro 플로우(`apps/mobile/e2e`) —
  [docs/ui-automation-mobile.md](docs/ui-automation-mobile.md)

### 아직 없는 것

- **앱 채팅 화면**: 서버 기능(HTTP·`/ws/chat`·접속자)은 앱도 쓸 수 있습니다. 웹 채팅 코어를 옮길 때는 세 곳을
  바꿉니다. 소켓 재연결(`chat-connection.ts`)에 `pagehide`/`pageshow`를 내는 `page` 인자를 `AppState`로 넘기고,
  알림 묶기(`chat-room.ts`)를 `AppState`로, 게스트 id(`guest-id.ts`)를 메모리나 기기 저장소로 바꿉니다.
- **앱 업로드 화면**: 같은 API(`multipart/form-data`의 `file`)를 씁니다. `CDN_BASE_URL`이 없으면 `url`이 상대
  경로라 앱은 `env.apiBaseUrl`을 앞에 붙여야 합니다.
- **앱 아이콘**: 아직 Expo 기본입니다.
- **React Compiler**: 웹 배포 빌드에만 쓰고 앱(Metro)에는 쓰지 않습니다. 앱 `.tsx`는 필요한 memo를 직접 씁니다.

## 서버에 더한 API

웹이 쓰는 기존 계약은 바꾸지 않았고, 앱만 보내는 신호로 나눕니다.

| 엔드포인트                                            | 용도                                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| `GET /api/version-policy?platform=`                   | 플랫폼별 최소·최신 버전과 스토어 주소                                         |
| `GET /api/app-config`                                 | 원격 설정(`revision` = ETag, 304)                                             |
| `POST /api/push-tokens`, `…/unregister`               | 기기 푸시 토큰 등록·해제                                                      |
| `/api/admin/*`                                        | 버전 정책·원격 설정·푸시 브로드캐스트. `ADMIN_TOKEN` 베어러, 비어 있으면 꺼짐 |
| `POST /api/voice/:id`                                 | 앱 없이 실행하는 음성 인텐트. `VOICE_TOKEN` 베어러                            |
| `POST /api/auth/app/sign-in`, `/api/auth/app/session` | 앱 로그인 시작, 받아 가기(POST)와 로그아웃(DELETE). `AUTH_DRIVER=oidc`에서만  |

- **버전 게이트**: 앱은 `X-App-Version`에 스토어 버전을, `X-Platform`에 `ios|android`를 보냅니다. `X-Platform`이
  있으면 버전 정책 기반의 426 `UPGRADE_REQUIRED`, 없으면(웹) 업스트림의 배포 스큐 409입니다.
- **페이지네이션**: `limit`이나 `cursor`가 오면 커서 모드(`CursorPage<T>`, keyset), 아니면 웹의 페이지 모드입니다.

## 빌드와 배포

- **CI**: 업스트림과 같은 검사에 앱 타입체크와 `voice:check`가 더해졌습니다(`.github/workflows/ci.yml`).
- **네이티브 빌드**: 느리고 서명 자격 증명이 필요해 `native-build.yml`로 나눴습니다. 수동 실행(프로필 선택)이나
  `v*` 태그(production)로 EAS 빌드를 돌립니다. 프로필은 `apps/mobile/eas.json`의 `development`·`staging`·`production`이고,
  처음에는 `apps/mobile`에서 `eas init`으로 EAS 프로젝트를 만들어야 합니다(`EAS_PROJECT_ID`).
- **출시·업데이트 운영**: 버전 정책 올리기, OTA와 스토어 업데이트, 코드사이닝 자산 관리 —
  [docs/release-playbook.md](docs/release-playbook.md)

> TODO: 서버와 앱을 어디에 배포하는지(서버 호스팅, EAS 계정, 스토어 계정), 누가 운영하는지 적습니다.

## 업스트림과 맞추기

- **받는 방법**: 업스트림은 로컬에서 merge로 받습니다.
  `git fetch upstream main && git merge upstream/main`(원격: `https://github.com/hwahee/boilerplate.git`).
  GitHub 웹 머지(Sync fork, PR 머지 버튼)는 쓰지 않습니다.
- **README는 이 저장소 것**: `.gitattributes`의 `README.md merge=ours`와 `bun install`이 등록하는 드라이버로,
  업스트림을 merge해도 이 README가 남습니다. README는 한 브랜치에서만 고칩니다.
- **쌓기 원칙**: 앱 때문에 업스트림 구조를 옮기지 않습니다. 파일은 고치기보다 더하고(`1001_mobile.sql`, 커서
  페이지네이션, 앱 메시지 카탈로그), 웹이 쓰는 계약은 바꾸지 않습니다. 그래서 업스트림을 계속 merge할 수 있습니다.
- **merge 뒤**: [docs/upgrade-guides/](docs/upgrade-guides/README.md)에서 아직 적용하지 않은 가이드를 따릅니다.
  `2026-10-mobile-upstream-sync.md`와 `2026-11-mobile-skin-rename.md`는 이 저장소가 쓴 것으로, 이 저장소에서
  출발한 다운스트림을 위한 가이드입니다.
- **마이그레이션 번호**: 업스트림 0000번대, 이 저장소 1000번대, 이 저장소의 다운스트림은 2000번대처럼 겹치지 않는
  번호대를 씁니다. 예전 `0002_mobile`로 만든 DB는 기록을 옮겨야 합니다(`2026-10-mobile-upstream-sync.md` 4.1).

## 문서

| 문서                                                    | 내용                                             |
| ------------------------------------------------------- | ------------------------------------------------ |
| [release-playbook.md](docs/release-playbook.md)         | 버전 정책, OTA·스토어 업데이트, 출시 절차        |
| [platform-decisions.md](docs/platform-decisions.md)     | iOS·Android 분기 기록(`*.ios.ts`/`*.android.ts`) |
| [voice-assistant.md](docs/voice-assistant.md)           | 음성 어시스턴트 설계와 카탈로그                  |
| [design-skins-mobile.md](docs/design-skins-mobile.md)   | 앱 디자인 스킨                                   |
| [overlay-mobile.md](docs/overlay-mobile.md)             | 앱 오버레이                                      |
| [palette-mobile.md](docs/palette-mobile.md)             | 앱 색 입력                                       |
| [ui-automation-mobile.md](docs/ui-automation-mobile.md) | testID와 Maestro                                 |
| [upgrade-guides/](docs/upgrade-guides/README.md)        | 업스트림 merge 뒤 할 일                          |
