/* 자랑하기 (클라우드플레어판): /s/코드 는 받은 사람이 보는 쪽, /s/코드.jpg 는 그 결과 그림.
   무료 서버는 그림을 그릴 만큼 오래 일할 수 없어서, 미리 만들어 둔 JPEG 토막(public/p)을 이어 붙이기만 한다.
   주소에는 이름도 생일도 없다. 정해진 코드가 아니면 첫 화면으로 보낸다 */
import D from './share-data.js';
const {ver}=D,N=900;
const RX={m:/^(\d{1,3})-([a-z]{3,6})-(\d{1,3})-([fm])(?:-(r))?$/,s:/^([a-z]{3,8})-(\d{1,3})-([fm])$/,y:/^(20\d\d)-(\d)-(\d{1,3})$/,o:/^(20\d\d)-(\d)-([fm])$/,n:/^(\d)-(\d{1,3})$/,f:/^(\d{1,3})$/,c:/^(\d{1,4})$/};
const bad=()=>{throw Error('code')},look=l=>D.looks[+l]?+l:bad(),yv=y=>y=='2027'?'r':'q',yr=y=>D.yrs.includes(+y)?y:bad();
/* 코드 → [글의 열쇠, 빈칸에 넣을 것, 이을 묶음들] */
const K={
 m:([sc,r,l,g,rb])=>[r,+sc>100?bad():+sc,()=>['m0',`a/${+sc}-${r}`,...(g=='m'?['g/m']:[]),`bb/${D.looks[look(l)]}-${rb||r}`,`b/${+l}-${rb||r}`]],
 s:([a,l,g])=>[a+'-'+g,'',()=>[`s0/${a}-${g}`,`ss/${a}-${D.looks[look(l)]}`,`sb/${a}-${+l}`,...(g=='m'&&D.joint[a]?.includes(+l)?[`sm/${a}-${+l}`]:[])]],
 y:([y,k,l])=>[k,yr(y),()=>['y0/'+yv(y),`yt/${y}-${k}`,`yb/${look(l)}-${yv(y)}`]],
 o:([y,k,g])=>[k,yr(y),()=>[`o0/${yv(y)}-${g}`,`ot/${y}-${k}`]],
 n:([i,l])=>[i,'',()=>['n0','nt/'+i,'nb/'+look(l)]],f:([l])=>['','',()=>['f0','fb/'+look(l)]],c:([i])=>[String(+i),'',()=>['c0','ct/'+ +i]]};
export const read=code=>{const k=String(code||''),q=/^[msyonfc]-/.test(k)&&k.length<32&&k.slice(2).match(RX[k[0]]);if(!q)bad();const z=D.k[k[0]],[key,x,parts]=K[k[0]](q.slice(1)),v=Object.hasOwn(z.v,key)?z.v[key]:bad(),P=parts(),f=s=>s.replace('{}',x);return{bg:z.bg,d:z.d,go:z.go,cta:z.cta,t:f(v[0]),alt:f(v[1]),parts:P}};
/* 묶음: 개수(u16), [자리(u16), 길이(u16)]…, 토막들. 뒤에 오는 묶음이 같은 자리를 덮는다 */
export function join(head,packs){const S=new Array(N);for(const b of packs){const v=new DataView(b.buffer,b.byteOffset,b.byteLength),c=v.getUint16(0,true);let p=2+c*4;for(let k=0;k<c;k++){const l=v.getUint16(4+k*4,true);S[v.getUint16(2+k*4,true)]=b.subarray(p,p+l);p+=l}}
 let t=head.length+N*2;for(const s of S)t+=s.length;const o=new Uint8Array(t);o.set(head);let p=head.length;for(let i=0;i<N;i++){o.set(S[i],p);p+=S[i].length;o[p++]=255;o[p++]=i<N-1?0xd0+i%8:0xd9}return o}
let HEAD=null;
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const NAME='petunse-멍냥궁합',HOST=u=>/^petunse(-[\w-]+)?\.pages\.dev$|^(www\.)?petunse\.(com|kr|co\.kr)$|^localhost$/.test(u.hostname)?u.origin:'https://petunse.pages.dev';
const page=(r,code,base,send)=>{const u=`${base}/s/${code}`,img=`${u}.jpg?v=${ver}`,dark=/^#ff[de]/.test(r.bg);return`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(r.t)} | ${NAME}</title>
<meta name="description" content="${e(r.d)} 무료로 먼저 볼 수 있어요.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="${r.bg}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${e(r.t)}">
<meta property="og:description" content="${e(r.d)} 무료로 먼저 볼 수 있어요.">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="960"><meta property="og:image:height" content="480"><meta property="og:image:alt" content="${e(r.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}">
<link rel="icon" type="image/png" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png">
<script src="/kk.js" defer></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css">
<style>
*{box-sizing:border-box;margin:0}html{height:100%}body{min-height:100%;background:${r.bg};color:${dark?'#14122b':'#fff'};font:17px/1.6 "Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;word-break:keep-all;-webkit-tap-highlight-color:transparent}
main{max-width:480px;margin:auto;min-height:100dvh;padding:18px 20px max(28px,env(safe-area-inset-bottom));display:flex;flex-direction:column}
.n{align-self:flex-start;color:inherit;text-decoration:none;font-weight:800;font-size:19px;letter-spacing:-.03em;min-height:44px;display:flex;align-items:center}.n i{font-style:normal;color:${dark?'#c23a35':'#d9ff43'}}
.c{flex:1;display:flex;flex-direction:column;justify-content:center;padding:18px 0 30px}
img{display:block;width:100%;height:auto;border-radius:20px;border:3px solid #14122b;background:#ffffff30}
h1{font-size:clamp(28px,8.4vw,36px);line-height:1.24;font-weight:800;letter-spacing:-.03em;margin-top:30px;text-wrap:balance}p{margin-top:12px;opacity:.92}
.w{display:flex;gap:9px;font-weight:700;opacity:1;text-wrap:balance}.w svg{flex:none;width:21px;height:20px;margin-top:4px;fill:${dark?'#d42a66':'#d9ff43'}}
.g{display:grid;gap:10px}.g>*{display:grid;place-items:center;min-height:58px;border:0;border-radius:18px;padding:12px 22px;font:inherit;font-size:18px;font-weight:700;text-decoration:none;text-align:center;cursor:pointer}
.g>:disabled{opacity:.55}.a{background:${dark?'#14122b':'#d9ff43'};color:${dark?'#fff':'#14122b'}}.b{background:${dark?'#14122b14':'#ffffff24'};color:inherit}
</style>
</head>
<body><main>
<a class="n" href="/"><span><i>pet</i>unse-멍냥궁합</span></a>
<div class="c"><img src="/s/${code}.jpg?v=${ver}" width="960" height="480" alt="${e(r.alt)}">
<h1>${e(send?'이 그림을 친구에게 보내보세요':r.d)}</h1><p>${send?'공유창에서 보낼 친구를 고르면 이 그림이 상자로 가요.':r.go=='cookie'?'쿠키는 발도장 1개로 깰 수 있어요.':'생일과 이름을 넣으면 무료로 먼저 볼 수 있어요.'}</p>${send?'':`<p class="w"><svg viewBox="0 0 60 56" aria-hidden="true"><ellipse cx="30" cy="38" rx="14" ry="11.5"/><ellipse cx="11" cy="24" rx="5.5" ry="7"/><ellipse cx="23" cy="13" rx="5.5" ry="7.5"/><ellipse cx="38" cy="13" rx="5.5" ry="7.5"/><ellipse cx="50" cy="24" rx="5.5" ry="7"/></svg><span>${r.go=='cookie'?'처음 오셨다면 환영 발도장 2개를 드려요.':'처음 오셨다면 무료 운세를 여는 발도장 2개도 드려요.'}</span></p>`}</div>
<div class="g">${send?`<button class="a" id="sh">공유창 열기</button><a class="b" href="/?go=${r.go}">${e(r.cta)}</a>`:`<a class="a" href="/?go=${r.go}">${e(r.cta)}</a><button class="b" id="sh">이 그림 공유하기</button>`}</div>
</main>
<script>
{const b=document.getElementById('sh'),t=location.origin+location.pathname;b.onclick=async()=>{if(window.KTALK&&KTALK.talk){b.disabled=true;const k=await KTALK.send(${JSON.stringify(r.t+'\n'+r.d).replace(/</g,'\\u003c')},${JSON.stringify(code)});b.disabled=false;if(k)return}if(navigator.share)try{await navigator.share({url:t});return}catch(e){if(e&&e.name=='AbortError')return}try{await navigator.clipboard.writeText(t);b.textContent='주소를 복사했어요. 대화창에 붙여넣어 주세요'}catch{prompt('이 주소를 복사해 주세요',t)}}}
</script>
</body></html>`};
export async function share({request:q,env}){const u=new URL(q.url),raw=decodeURIComponent(u.pathname.replace(/^\/s\//,'')),jpg=/\.jpg$/.test(raw),code=raw.replace(/\.jpg$/,'');
 const res=(b,s,h)=>new Response(q.method=='HEAD'?null:b,{status:s,headers:{'X-Content-Type-Options':'nosniff',...h}}),away=to=>res(null,302,{Location:to,'Cache-Control':'public, max-age=300'});
 let r;try{r=read(code)}catch{return away(jpg?'/og.jpg':'/')}
 if(!jpg){const h=page(r,code,HOST(u),u.searchParams.get('send')),j=h.slice(h.lastIndexOf('<script>')+8,h.lastIndexOf('</script>')),d=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(j)))));
  return res(h,200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=300','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':`script-src 'self' 'sha256-${d}' https://t1.kakaocdn.net; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://*.kakao.com`})}
 const get=async f=>{const a=await env.ASSETS.fetch(new URL(`/p/${f}.bin`,u));if(!a.ok)throw Error(f+' '+a.status);return new Uint8Array(await a.arrayBuffer())};
 try{const[head,...P]=await Promise.all([HEAD||get('head'),...r.parts.map(get)]);HEAD=head;return res(join(head,P),200,{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=31536000, immutable'})}
 catch(x){console.error('그림',code,x?.message);return away('/og.jpg')}}
