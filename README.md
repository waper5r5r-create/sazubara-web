# 별첩사주 (구 SAZUBARA) — 독립 웹 배포판

> 2026-10-18 서비스명을 사주바라 → 별첩사주로 변경했습니다. 저장소·Vercel·Supabase 프로젝트 이름은 아직 `sazubara`를 그대로 씁니다.

서비스 주소는 **https://www.byeolcheop.com** 입니다. 이 저장소의 `main` 브랜치와 Vercel 프로젝트가 연결돼 있어서,
`main`에 push하면 몇십 초 뒤 실제 사이트에 반영됩니다. 도메인과 링크는 그대로 유지됩니다.

빌드 도구도, npm 의존성도 없습니다. 정적 HTML 파일들과 Vercel 서버리스 함수(`api/*.js`)가 전부이고,
서버는 Supabase가 제공하는 REST(PostgREST)·Auth·Storage를 `fetch`로 직접 호출합니다.

## 1. 지금 구조

### 화면 — `index.html` 한 파일 안의 4탭 SPA

`index.html`(약 1.3MB) 하나에 화면·스타일·사주 계산 로직이 모두 들어 있고, 아래 탭을 오가며 씁니다.

| 탭 | `data-tab` | 내용 |
| --- | --- | --- |
| 사주풀이 | `saju` | 생년월일시 입력 → 사주 명식, 기질·연애·직업·재물 요약, 대운·신살·올해 흐름 |
| 오늘의 운세 | `today` | 오늘 하루와 이번 달 흐름 (프리미엄은 유료) |
| 궁합 | `compat` | 두 사람 사주 비교, 앞부분 무료 + 깊이 보기 유료 |
| 콘텐츠 | `reports` | 주제별 이야기(웹툰형 리포트) 목록. 신년운세·이안의 비밀·연서·이직 타이밍 등 |

그 밖의 정적 페이지:

- `success.html` / `fail.html` — 결제 성공·실패(취소) 리다이렉트 처리
- `legal.html` — 이용약관·개인정보처리방침·환불 정책·이용 요금·사업자 정보
- `admin.html` — `/admin` 으로 연결되는 관리자 화면(후기 관리)
- `404.html`, `compat.html`(궁합 링크용 진입 — 미리보기만 궁합 카드로 보여 주고 사람은 `/?compat` 또는 초대 화면으로 보냄), 미리보기용 `*-preview.html`(배포에서는 제외)
- `sitemap.xml`, `robots.txt`, `og/`(링크 미리보기 카드 이미지)

### 링크 미리보기 — `middleware.js`

`/?newyear`, `/?go=love`, `/?compat`, `/?today` 처럼 주소에 값이 붙으면 서버에서 `index.html`을 받아
`og:title`·`og:description`·`og:image`·`<title>` 만 바꿔 내려줍니다. 카카오톡·네이버 같은 미리보기는
화면 스크립트를 실행하지 않고 처음 받은 HTML만 읽기 때문에, 주제별로 다른 카드가 보이게 하려는 장치입니다.
값이 없으면 손대지 않고 원래 `index.html`을 그대로 보냅니다.

### 서버 — Vercel 서버리스 함수 11개

Vercel Hobby 요금제는 함수 개수가 12개로 제한됩니다. 그래서 관련된 일은 한 파일 안에서 `?action=`·`?scope=`로
나눠 처리합니다. **현재 11개라 여유는 1개뿐**이니, 새 엔드포인트가 필요하면 기존 함수에 action을 더하는 쪽을 먼저 보세요.

| 함수 | 메서드 | 하는 일 |
| --- | --- | --- |
| `/api/config` | GET | 브라우저에 내려도 되는 토스 클라이언트 키와 토스페이 모드(`test`/`live`) |
| `/api/reports/list` | GET | 콘텐츠 목록, 콘텐츠 하나의 본문. 유료 본문은 구매한 기기에만 내려줍니다 |
| `/api/reports/unlock` | GET·POST | 이야기(주제별 리포트) 건별 결제 — 견적 발급 / 토스페이 결제창 생성 / 결제 승인 |
| `/api/reports/reviews` | GET·POST | 구매 확인 후기 조회·작성 |
| `/api/unlock` | GET·POST | 이야기 외 유료 콘텐츠 공용 결제(기본사주 심층·오늘의 프리미엄·궁합 깊이 보기)와 보유 목록 조회 |
| `/api/invite` | GET·POST | 초대 — `?action=list`(내가 초대한 친구) / `received`(나를 초대한 친구) / `who`(보낸 사람 이름) / `redeem`(등록) |
| `/api/device/save-saju` | POST | 이 기기의 현재 사주 입력값을 `devices`에 저장(초대 카드에 쓰임) |
| `/api/account/link` | POST | 로그인 계정 ↔ 기기 연결, 로그인 없이 구매 내역 옮기기(`restore-issue` / `restore`) |
| `/api/promo/redeem` | POST | 프로모션 코드 사용(유료 콘텐츠 열기) |
| `/api/pay-log` | POST | 결제 실패·브라우저 불일치 기록 남기기(열어 주는 일은 하지 않음) |
| `/api/admin/reports` | POST | 관리자 — 콘텐츠 컨셉·컷 저장/삭제, `?scope=reviews` 로 후기 관리 |

`api/` 안에서 `_`로 시작하는 파일(`_supabase.js`, `_account.js`, `_tosspay.js`, `_payment-quote.js`,
`_report-access.js`, `_contents.js`, `_review-products.js`, `_report-editorial.js`, `_report-presentation.js`,
`_*-content.js`, `admin/_gate.js`, `admin/_reviews.js`)은 함수가 아니라 공용 헬퍼입니다. 함수 개수에 잡히지 않습니다.

### 데이터 — Supabase

Vercel 환경변수의 `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`(service_role)로 서버(`api/*.js`)에서만 접근합니다.
이 키는 브라우저로 내려가지 않고, 브라우저가 쓰는 쪽은 공개 가능한 publishable 키와 로그인 토큰뿐입니다.

코드에서 쓰는 테이블: `devices`, `device_secrets`, `account_devices`, `invite_redemptions`,
`report_concepts`, `report_panels`, `report_unlocks`(예전 통합 결제 기록), `paid_unlocks`(지금의 건별 결제 기록),
`report_reviews`, `review_moderation_log`, `promo_codes`, `promo_redemptions`,
`admin_users`, `admin_auth_failures`, `payment_failures`.
이미지는 Supabase Storage에 올리고 공개 URL을 씁니다.

테이블은 대부분 Supabase SQL 편집기에서 직접 만들었고, `database/` 폴더에는 그중 일부 스크립트만 남아 있습니다.

## 2. 결제 — 크레딧은 폐지, 콘텐츠 건별 결제

예전의 "크레딧 충전" 방식은 없어졌습니다. 지금은 콘텐츠를 살 때마다 **그 콘텐츠 하나만** 열리는 건별 결제입니다.
결제 경로는 두 가지이고, 둘 다 금액을 서버가 정합니다(브라우저가 보낸 금액은 믿지 않습니다).

1. **카드 결제 (토스페이먼츠 결제창)** — `prepare`/`prepareCheckout`으로 서버가 주문번호와 금액을 정하고
   HMAC으로 서명한 견적(`api/_payment-quote.js`, 24시간 유효)을 내려줍니다. `success.html`이 그 견적과 함께
   `POST /api/reports/unlock`(또는 `/api/unlock`)을 부르면, 서버가 견적 서명을 확인한 뒤 토스페이먼츠
   승인 API를 호출하고, 응답의 `totalAmount`·`orderId`·`status`·`currency`를 다시 대조합니다.
2. **토스페이 직연동 (토스 간편결제)** — `api/_tosspay.js`. `autoExecute:false`로 결제를 만들어 구매자가 인증만
   마친 상태(`PAY_APPROVED`)로 돌아오면, 서버가 상태와 금액을 확인한 뒤 직접 승인(`execute`)합니다.
   이미 보유한 콘텐츠처럼 열 수 없는 건은 승인하지 않으므로 돈이 빠져나가지 않습니다.
   `TOSSPAY_API_KEY`가 없으면 카드 결제만 열리고 토스페이는 "준비 중"으로 안내합니다.

같은 주문번호로 다시 호출돼도 `paid_unlocks.order_id`의 unique 제약과 재조회 덕분에 중복 지급되지 않습니다.
승인은 됐는데 DB 기록이 실패한 경우에는 결제 상태를 다시 조회해 복구합니다.

### 가격 (코드에 있는 값)

| 상품 | 금액 | 코드 |
| --- | --- | --- |
| 주제별 이야기(연애·직업·재물·결혼·이안의 비밀) | 7,900원 | `api/_report-access.js` `STAGE_PRICE` |
| 2027 신년운세 | 4,900원 | `api/_newyear-content.js` |
| 연서(여우의 인연 장부) | 9,900원 | `api/_yeonseo-content.js` |
| 2027 상반기 이직·합격 타이밍 | 7,900원 | `api/_jobtiming-content.js` |
| 2027 갈림길 | 4,900원 | `api/_fork-content.js` |
| 기본사주 심층(전체) | 4,900원 | `api/unlock.js` |
| 기본사주 심층(카테고리 하나) | 990원 | `api/unlock.js` |
| 오늘의 운세 프리미엄 | 990원 | `api/unlock.js` |
| 궁합 깊이 보기 | 2,900원 | `api/unlock.js` |

화면 쪽 등록표(`index.html`의 `CONTENTS`)·`fail.html`·`legal.html` 가격표와 서버 값이 어긋나지 않는지는
`tests/contents.test.js`가 확인합니다.

`POST /api/promo/redeem`은 테스트 배포용 코드로, 코드 하나당 `feature-saju-deep`·`feature-today-premium`이
열립니다(같은 기기 1회, `max_redemptions` 소진 시 종료). 코드는 Supabase SQL 편집기에서 `promo_codes`에 직접 넣습니다.

## 3. 로그인과 기기 연결

사람을 식별하는 기본 단위는 **기기(브라우저)** 입니다. 브라우저에 저장되는 `device_id`를 기준으로
구매 내역·초대 기록이 쌓입니다.

- **카카오 로그인** — Supabase Auth의 Kakao 공급자(OAuth, PKCE)를 씁니다. 브라우저는 Supabase JS를 CDN에서
  불러오고, 카카오 JavaScript 키는 `index.html` 안에 들어 있습니다(공개 값). 카카오 OAuth 클라이언트 정보는
  Supabase 대시보드의 Auth > Providers 에서 관리합니다.
- **기기 연결** — 로그인하면 지금 기기를 그 계정에 묶습니다(`api/account/link`, `account_devices`).
  같은 계정에 묶인 기기끼리는 산 콘텐츠를 함께 열 수 있고, 최대 20대까지 묶입니다.
  연결할 때는 그 기기에만 있는 비밀 키(`device_secrets`, 해시로만 저장)를 함께 확인합니다.
- **로그인 없이 옮기기** — "구매 내역 링크"(서버 키로 서명, 1년 유효)나 결제 주문번호로 다른 기기에
  구매 내역을 연결할 수 있습니다.
- 서버는 Supabase 로그인 토큰을 `/auth/v1/user`로 확인해서 사용자 id를 얻습니다(`api/_account.js`).

## 4. 관리자

- **`/admin` (후기 관리)** — `admin.html`. 카카오로 로그인하거나(`admin_users`에 등록된 계정만 통과),
  관리자 비밀번호(`ADMIN_SECRET`, `x-admin-secret` 헤더)로 들어갑니다.
  비밀번호를 계속 넣어 보는 시도는 15분 안에 접속당 5회, 사이트 전체 30회에서 15분 차단됩니다
  (`api/admin/_gate.js`, `admin_auth_failures`, IP는 단방향 해시로만 저장).
- **후기 정책** — 후기는 실제로 돈을 내고 산 기기만, 상품마다 1번 쓸 수 있습니다. 관리자는 숨기기·답글·삭제만
  할 수 있고 글을 고치거나 새로 넣는 기능은 일부러 없습니다. 숨김·삭제 사유는 정해진 목록에서만 고르고
  `review_moderation_log`에 남깁니다(`api/admin/_reviews.js`).
- **콘텐츠 편집** — 사이트 주소 뒤에 `#report-admin`을 붙이면 앱 안에서 콘텐츠 컨셉과 컷(그림·문구)을
  저장·삭제할 수 있습니다. 이미지는 브라우저에서 줄여 base64로 보내고 서버가 Supabase Storage에 올립니다
  (`POST /api/admin/reports`).

## 5. 폴더 구조

```
index.html                  메인 앱 (4탭 SPA — 화면·스타일·사주 계산 로직)
success.html, fail.html     결제 성공 / 실패·취소 처리
legal.html                  약관·개인정보·환불·요금·사업자 정보
admin.html                  관리자 화면 (/admin)
middleware.js               주제별 링크 미리보기(og) 카드
vercel.json                 리전(icn1)·헤더·리다이렉트·rewrite 설정
api/                        서버리스 함수 11개 + `_` 공용 헬퍼
api/_supabase.js            Supabase REST·Storage 호출, 관리자 비밀번호 확인, body/query 파싱
api/_account.js             기기 연결·로그인 토큰 확인·구매 내역 링크
api/_payment-quote.js       결제 견적 서명(HMAC), 주문번호 생성
api/_tosspay.js             토스페이 직연동(생성·상태 확인·승인)
api/_report-access.js       건별 결제 접근 권한 확인, 이야기 가격
api/_contents.js            서버 콘텐츠 등록표 (새 콘텐츠는 여기에 한 칸 추가)
api/_review-products.js     후기를 쓸 수 있는 상품 목록과 구매 확인
api/_report-editorial.js    컷 문구 편집 보조
api/_report-presentation.js 콘텐츠 목록 표시값
api/_*-content.js           콘텐츠별 본문 생성 (신년·이안·연서·이직·연애·직업·재물·결혼)
api/account/link.js         로그인 계정 ↔ 기기 연결, 구매 내역 복원
api/device/save-saju.js     이 기기의 사주 입력값 저장
api/invite.js               초대 list / received / who / redeem
api/unlock.js               이야기 외 유료 콘텐츠 결제
api/pay-log.js              결제 실패 기록
api/promo/redeem.js         프로모션 코드
api/reports/list.js         콘텐츠 목록·본문
api/reports/unlock.js       이야기 건별 결제
api/reports/reviews.js      구매 후기
api/admin/reports.js        관리자: 컨텐츠 저장·삭제 / ?scope=reviews 후기 관리
api/admin/_gate.js          관리자 비밀번호 잠금 (헬퍼)
api/admin/_reviews.js       후기 관리 동작 (헬퍼)
tests/                      node:test 테스트 24개 파일
database/                   Supabase 테이블 SQL (일부만)
assets/, og/                그림·공유 카드 이미지
.github/workflows/test.yml  테스트 CI
```

## 6. 환경변수

전부 **서버 전용**이고, Vercel 대시보드 > Settings > Environment Variables 에 등록합니다.
로컬에서는 `.env.example`을 `.env.local`로 복사해 값을 채웁니다. 실제 키를 저장소에 커밋하면 안 됩니다.

| 이름 | 쓰는 곳 | 설명 |
| --- | --- | --- |
| `TOSS_CLIENT_KEY` | `api/config.js` | 토스페이먼츠 클라이언트 키(공개 값). 브라우저로 내려갑니다 |
| `TOSS_SECRET_KEY` | `api/reports/unlock.js`, `api/unlock.js`, `api/_payment-quote.js` | 토스페이먼츠 시크릿 키. 결제 승인과 견적 서명에 씁니다 |
| `TOSSPAY_API_KEY` | `api/_tosspay.js` | 토스페이 직연동 API 키(`sk_test_`/`sk_live_`) |
| `SUPABASE_URL` | `api/_supabase.js`, `api/_account.js` | Supabase 프로젝트 주소 |
| `SUPABASE_SERVICE_ROLE_KEY` | `api/_supabase.js`, `api/_account.js` | service_role 시크릿 키 (anon/publishable 키가 아닙니다) |
| `ADMIN_SECRET` | `api/_supabase.js`, `api/admin/*` | 관리자 비밀번호. 비워 두면 비밀번호로는 관리자 기능이 모두 막힙니다 |

브라우저로 나가는 값(Supabase 프로젝트 주소·publishable 키, 카카오 JavaScript 키)은 공개 값이라
`index.html`·`admin.html` 안에 그대로 있습니다. 여기에 시크릿 키를 넣으면 안 됩니다.

## 7. 로컬 실행과 테스트

Node 18 이상이면 됩니다(`package.json`의 `engines`). npm 의존성은 없습니다.

```bash
npm test                # = node --test tests/*.test.js
```

테스트 파일 24개, 실행하면 207개 테스트가 돕니다(파일 안에서 반복문으로 만드는 경우가 있어 호출 지점 197개보다 많습니다).

테스트는 `tests/*.test.js`이고, `index.html`의 스크립트를 `vm`으로 실행하거나 `api/*.js` 핸들러를
가짜 요청/응답으로 직접 부르는 방식입니다. 결제·DB 호출은 `fetch`를 스텁으로 바꿔 두어서
**네트워크도, 실제 키도 필요 없습니다.**

화면과 결제 흐름을 로컬에서 끝까지 보려면 Vercel CLI를 씁니다.

```bash
npm i -g vercel
vercel dev            # .env.local 에 테스트 키를 넣고 실행
```

## 8. CI

`.github/workflows/test.yml`이 `main`에 push될 때와 모든 pull request에서 `npm test`를 돌립니다
(Ubuntu + Node 22, 시크릿 없음). 테스트가 깨지면 PR 화면의 체크가 빨갛게 표시됩니다.

## 9. 배포

1. 이 저장소를 Vercel 프로젝트에 연결합니다(Framework Preset: **Other**). `main`에 push하면 자동 배포됩니다.
2. 도메인은 Vercel 프로젝트 > Settings > Domains 에서 연결합니다. `sazubara-web.vercel.app`으로 들어온 요청은
   `vercel.json`이 `https://www.byeolcheop.com`으로 넘깁니다.
3. 실제 결제를 받으려면 토스페이먼츠 가맹 심사 후 `TOSS_CLIENT_KEY`/`TOSS_SECRET_KEY`(그리고 토스페이를 쓴다면
   `TOSSPAY_API_KEY`)를 라이브 키로 교체하면 됩니다. 코드는 고칠 필요가 없습니다.
   사업자등록·통신판매업 신고 등 행정 절차는 별도로 진행해야 합니다.
