# ikhan-cms

익한무역 관리자 화면. 직원이 휴대폰·PC 브라우저에서 원단·입고·문의를 관리한다. 데이터는 [ikhan-api](../ikhan-api) 의 관리 API(`/admin/...`)로 읽고 쓴다.

- Next.js 16 + React + TypeScript + Tailwind
- 로그인: `POST /admin/auth/login` 으로 받은 JWT 를 브라우저에 저장
- 검색 엔진에 노출하지 않음 (`robots: noindex`)

## 실행

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL 설정
npm install
npm run dev                  # http://localhost:3001
```

첫 관리자 계정은 ikhan-api 를 처음 실행할 때 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 로 만들어진다.

## 화면

| 경로 | 내용 |
| --- | --- |
| `/fabrics` | 원단 목록, 등록·수정 (한·영 이름, 스펙, B급 사유, 국내/해외 노출), 사진, 재고 로트 |
| `/inbounds` | 이번 주 입고 등록, 공개/숨김 |
| `/inquiries` | 국내·해외 문의와 샘플 요청, 상태·내부 메모 |
| `/materials` | 소재 분류 |
| `/content` | 메인 문구, 해외 사이트 규모 수치 |

저장하면 `NEXT_PUBLIC_FRONT_REVALIDATE_URL` 로 프론트 캐시 갱신을 요청한다 (설정한 경우).

## 할 일

- [ ] 사진 업로드: R2 서명 URL 로 휴대폰 카메라에서 바로 올리기 (지금은 이미지 URL 입력)
- [ ] 입고 화면에서 원단·로트 한 번에 등록
- [ ] 직원 계정 관리
- [ ] 프론트 캐시 갱신 비밀값을 서버 쪽으로 옮기기 (지금은 브라우저에 노출됨)
