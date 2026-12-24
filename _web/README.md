petunse-멍냥궁합 (클라우드플레어 Pages)

- `public/` 그대로 보이는 파일. `functions/`, `server/` 로그인과 기록 저장(`/api`), 자랑하기 쪽과 그림(`/s`).
- `draw/` 공유 그림을 토막으로 미리 그리는 코드. 깃허브 자동 작업이 그려서 `public/p/` 에 놓는다(저장소에는 넣지 않는다).
- `deploy.sh` 자동 작업(`.github/workflows/petunse.yml`)이 차례로 부르는 일: 계정, 기록 저장소, 사이트 자리, 카카오 열쇠, 올리기, 확인.
- 저장소: D1 `petunse` (`wrangler.toml` 의 `DB`). 번호는 올릴 때 채운다.
- 비밀 값 `CLOUDFLARE_API_TOKEN`, `KAKAO_KEY`(REST API 키), `KAKAO_SECRET`(클라이언트 시크릿)은 깃허브 저장소 설정의 Secrets 에만 넣고 여기에는 적지 않는다.
- 여는 날: 2026년 12월 25일
