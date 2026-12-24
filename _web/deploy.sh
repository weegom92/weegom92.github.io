#!/bin/bash
# 깃허브 자동 작업(.github/workflows/petunse.yml)이 차례로 부르는 일.  bash deploy.sh 일이름
# 비밀 값은 환경 변수로만 받고 화면에 찍지 않는다. 계정과 저장소의 번호도 기록에서 가린다
set -euo pipefail; cd "$(dirname "$0")"
P=petunse; A="${CF_API:-https://api.cloudflare.com/client/v4}"; SITE="${SITE_URL:-https://$P.pages.dev}"; KA="${KAUTH_URL:-https://kauth.kakao.com}"; W="${WRANGLER:-npx --yes wrangler@4.177.0}"
export CI=1 WRANGLER_HIDE_BANNER=true WRANGLER_SEND_METRICS=false
api(){ curl -sS --retry 3 --max-time 60 -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H 'Content-Type: application/json' "$@"; }
ok(){ [ "$(jq -r '.success' <<<"$1" 2>/dev/null)" = true ]; }
why(){ jq -c '[.errors[]?|"\(.code) \(.message)"]' <<<"$1" 2>/dev/null || echo "답이 이상해요"; }
stop(){ echo "::error::$1"; exit 1; }
case "${1:-}" in
account) # 열쇠가 맞는지, 어느 계정인지
  R=$(api "$A/accounts?per_page=50"); ok "$R" || stop "CLOUDFLARE_API_TOKEN 이 맞지 않아요 $(why "$R")"
  ACC=""; for i in $(jq -r '.result[].id' <<<"$R"); do T=$(api "$A/accounts/$i/pages/projects?per_page=1"); if ok "$T"; then ACC=$i; break; fi; echo "이 계정에서는 페이지스를 쓸 수 없어요 $(why "$T")"; done
  [ -n "$ACC" ] || stop "이 토큰으로는 Cloudflare Pages 를 고칠 수 없어요"
  echo "::add-mask::$ACC"; echo "CLOUDFLARE_ACCOUNT_ID=$ACC" >> "$GITHUB_ENV"; echo "계정 확인";;
db) # 기록 저장소(D1). 없을 때만 만든다
  U="$A/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database"; R=$(api "$U?name=$P&per_page=100"); ok "$R" || stop "이 토큰으로는 D1 을 쓸 수 없어요 $(why "$R")"
  D=$(jq -r --arg n "$P" '[.result[]|select(.name==$n)][0].uuid // empty' <<<"$R")
  if [ -z "$D" ]; then R=$(api -X POST "$U" --data '{"name":"'$P'","primary_location_hint":"apac"}'); ok "$R" || stop "저장소를 만들지 못했어요 $(why "$R")"; D=$(jq -r '.result.uuid' <<<"$R"); echo "저장소를 새로 만들었어요"; else echo "저장소가 있어요"; fi
  [[ "$D" =~ ^[0-9a-f-]{36}$ ]] || stop "저장소 번호가 이상해요"
  echo "::add-mask::$D"; sed -i "s/^database_id = .*/database_id = \"$D\"/" wrangler.toml; grep -q "$D" wrangler.toml
  R=$(api -X POST "$U/$D/query" --data '{"sql":"SELECT 1"}'); echo "있는 곳: $(jq -c '.result[0].meta|{served_by_region,served_by_colo}' <<<"$R" 2>/dev/null)";;
project) # 사이트 자리. 없을 때만 만든다
  U="$A/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects"; R=$(api "$U/$P")
  if ! ok "$R"; then R=$(api -X POST "$U" --data '{"name":"'$P'","production_branch":"main"}'); ok "$R" || stop "사이트 자리를 만들지 못했어요 $(why "$R")"; echo "사이트 자리를 새로 만들었어요"; else echo "사이트 자리가 있어요"; fi
  S=$(jq -r '.result.subdomain' <<<"$R"); echo "주소 $S"; [ "$S" = "$P.pages.dev" ] || stop "petunse.pages.dev 는 이미 다른 사람이 쓰고 있어요. 받은 주소: $S";;
secrets) # 카카오 열쇠. 아직 없으면 로그인만 닫힌 채로 연다
  for n in KAKAO_KEY KAKAO_SECRET; do v=$(printf %s "${!n:-}" | tr -d '[:space:]'); if [ -z "$v" ]; then echo "$n 없음"; continue; fi
    [[ "$v" =~ ^[A-Za-z0-9]{32}$ ]] || stop "$n 의 모양이 이상해요. 카카오에서 다시 복사해 주세요"
    if grep -qF "$v" public/kk.js; then stop "$n 에 자바스크립트 키가 들어 있어요. $([ $n = KAKAO_KEY ] && echo 'REST API 키' || echo '클라이언트 시크릿')를 넣어 주세요"; fi
    printf %s "$v" | $W pages secret put "$n" --project-name "$P" >/tmp/put.log 2>&1 || { grep -i error /tmp/put.log | head -3 || true; stop "$n 을 넣지 못했어요"; }; echo "$n 넣음"; done
  # 두 값이 맞는지 카카오에 물어본다: 지어낸 코드를 내밀었을 때 '그런 코드가 없다'(KOE320)고 하면 열쇠는 둘 다 맞다
  k=$(printf %s "${KAKAO_KEY:-}" | tr -d '[:space:]'); v=$(printf %s "${KAKAO_SECRET:-}" | tr -d '[:space:]')
  if [ -n "$k" ] && [ -n "$v" ]; then
    R=$(printf 'url = "%s/oauth/token"\ndata = "grant_type=authorization_code&client_id=%s&client_secret=%s&redirect_uri=%s/api/kakao&code=check"\n' "$KA" "$k" "$v" "$SITE" | curl -s --retry 2 --max-time 20 -K -) || true
    case "$(jq -r '.error_code // empty' <<<"$R" 2>/dev/null || true)" in
    KOE320) echo "카카오가 두 값을 알아봤어요";; KOE101) stop "KAKAO_KEY 가 맞지 않아요. 카카오의 REST API 키를 다시 복사해 주세요";;
    KOE010) stop "KAKAO_SECRET 이 맞지 않아요. 클라이언트 시크릿의 카카오 로그인 줄에 있는 코드를 넣어 주세요";;
    *) echo "::warning::카카오의 답을 읽지 못했어요 $(jq -c '{error,error_code}' <<<"$R" 2>/dev/null || true)";; esac
  fi;;
upload) # 올리기
  N=$(find public -type f | wc -l); echo "파일 $N 개"; [ "$N" -gt 7000 ] && [ "$N" -lt 19500 ] || stop "파일 수가 이상해요"
  $W pages deploy public --project-name "$P" --branch main --commit-dirty=true 2>&1 | grep -v '^$' | tail -15;;
check) # 실제 주소에서 하나씩 열어 본다
  for i in $(seq 30); do [ "$(curl -s -o /dev/null -w '%{http_code}' "$SITE/")" = 200 ] && break; sleep 5; done; bad=0
  t(){ local r n; for n in 1 2 3 4 5 6; do r=$(curl -s -o /tmp/o -w '%{http_code} %{content_type}' "$SITE$1") || true; [[ "$r" == 5* || "$r" == 000* ]] || break; sleep 8; done; if [[ "$r" == $2* ]]; then echo "ok   $1 → $r $(stat -c %s /tmp/o)"; else echo "실패 $1 → $r (바란 것 $2)"; bad=$((bad+1)); fi; }
  t / '200 text/html'; t /privacy '200 text/html'; t /mv '200 text/html'; t /kk.js '200 '; t /og.jpg '200 image/jpeg'; t /s/m-93-give-19-f '200 text/html'; t /s/m-93-give-19-f.jpg '200 image/jpeg'; t /s/c-1099.jpg '200 image/jpeg'; t /s/x-1 '302'; t /api/me '401 application/json'; t /no/such '404'
  L=$(curl -s -o /dev/null -w '%{redirect_url}' -H "Cookie: pt_st=$(printf 'a%.0s' $(seq 24)).i.1" "$SITE/api/login"); echo "로그인 단추가 가는 곳: ${L%%\?*}"
  if [[ "$L" == "$KA"/* ]]; then U=$(curl -sL --retry 2 --max-time 25 -A 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' -H 'Accept-Language: ko' -o /tmp/kk -w '%{http_code} %{url_effective}' "$L") || true; e=$(grep -oE 'KOE[0-9]{3}' /tmp/kk 2>/dev/null | head -1 || true)
    if [ -z "$e" ] && [[ "$U" == 000* ]]; then echo "::warning::이 자리에서 카카오에 닿지 못해서 로그인 화면은 보지 못했어요. 사이트는 올라갔어요"
    elif [ -n "$e" ] || [[ "$U" != 200* ]]; then echo "실패 카카오 로그인 화면 → ${U%%\?*} $e"; bad=$((bad+1)); else echo "ok   카카오 로그인 화면 → ${U%%\?*}"; fi; fi
  [ $bad = 0 ] || stop "실제 주소에서 $bad 가지가 이상해요";;
*) stop "모르는 일: ${1:-}";;
esac
