/* 자랑하기 주소: /s/코드 는 받은 사람이 보는 쪽(카톡 미리보기 글 포함), /s/코드.jpg 는 그 결과 그림.
   주소에는 이름도 생일도 없다. 정해진 코드가 아니면 첫 화면으로 보낸다 */
const fs=require('fs'),path=require('path'),C=require('./_lib/cards.js'),{ver}=require('./_lib/data.json');
const IMG=[path.join(__dirname,'..','img'),path.join(process.cwd(),'img'),path.join(process.cwd(),'_petunse','img')].find(d=>fs.existsSync(d));
const PNG=new Map;
const inline=async(sharp,svg)=>{const L=[...new Set([...svg.matchAll(/href="img\/([0-9a-f]+\.webp)"/g)].map(m=>m[1]))];
 await Promise.all(L.map(async n=>{if(PNG.has(n))return;const b=await sharp(path.join(IMG,n)).png({compressionLevel:1}).toBuffer();if(PNG.size>80)PNG.clear();PNG.set(n,'data:image/png;base64,'+b.toString('base64'))}));
 const M=new Map(L.map(n=>[n,PNG.get(n)]));return svg.replace(/href="img\/([0-9a-f]+\.webp)"/g,(_,n)=>`href="${M.get(n)}"`)};
const picture=async code=>{const sharp=require('sharp'),svg=C.card(code);return sharp(Buffer.from(await inline(sharp,svg))).jpeg({quality:88,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer()};
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const NAME='petunse-멍냥궁합',HOST=h=>/^((www\.)?petunse\.(com|kr|co\.kr)|petunse(-[\w-]+)?\.vercel\.app|localhost:\d+)$/.test(h||'')?(h.startsWith('localhost')?'http://':'https://')+h:'https://petunse.vercel.app';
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
<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="600"><meta property="og:image:alt" content="${e(r.alt)}">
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
<div class="c"><img src="/s/${code}.jpg?v=${ver}" width="1200" height="600" alt="${e(r.alt)}">
<h1>${e(send?'이 그림을 친구에게 보내보세요':r.d)}</h1><p>${send?'공유창을 열면 그림과 주소가 함께 가요.':r.go=='cookie'?'쿠키는 발도장 1개로 깰 수 있어요.':'생일과 이름을 넣으면 무료로 먼저 볼 수 있어요.'}</p>${send?'':`<p class="w"><svg viewBox="0 0 60 56" aria-hidden="true"><ellipse cx="30" cy="38" rx="14" ry="11.5"/><ellipse cx="11" cy="24" rx="5.5" ry="7"/><ellipse cx="23" cy="13" rx="5.5" ry="7.5"/><ellipse cx="38" cy="13" rx="5.5" ry="7.5"/><ellipse cx="50" cy="24" rx="5.5" ry="7"/></svg><span>${r.go=='cookie'?'처음 오셨다면 환영 발도장 2개를 드려요.':'처음 오셨다면 무료 운세를 여는 발도장 2개도 드려요.'}</span></p>`}</div>
<div class="g">${send?`<button class="a" id="sh">공유창 열기</button><a class="b" href="/?go=${r.go}">${e(r.cta)}</a>`:`<a class="a" href="/?go=${r.go}">${e(r.cta)}</a><button class="b" id="sh">이 그림 공유하기</button>`}</div>
</main>
<script>
{const b=document.getElementById('sh'),t=${JSON.stringify(r.t).replace(/</g,'\\u003c')}+'\\n'+location.origin+location.pathname;b.onclick=async()=>{if(window.KTALK&&KTALK.talk){b.disabled=true;const k=await KTALK.send(${JSON.stringify(r.t+'\n'+r.d).replace(/</g,'\\u003c')},${JSON.stringify(code)});b.disabled=false;if(k)return}if(navigator.share)try{await navigator.share({title:${JSON.stringify(NAME)},text:t});return}catch(e){if(e&&e.name=='AbortError')return}try{await navigator.clipboard.writeText(t);b.textContent='복사했어요. 대화창에 붙여넣어 주세요'}catch{prompt('이 글을 복사해 주세요',t)}}}
</script>
</body></html>`};
module.exports=async(req,res)=>{
 const q=new URL(req.url,'http://x'),raw=String(req.query?.c||q.searchParams.get('c')||q.pathname.replace(/^\/s\//,'')),jpg=/\.jpg$/.test(raw),code=raw.replace(/\.jpg$/,'');
 const away=(to,age)=>{res.statusCode=302;res.setHeader('Location',to);res.setHeader('Cache-Control',`public, max-age=0, s-maxage=${age}`);res.end()};
 let r;try{r=C.read(code)}catch{return away(jpg?'/og.jpg':'/',3600)}
 if(!jpg){res.statusCode=200;res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=86400');return res.end(page(r,code,HOST(req.headers['x-forwarded-host']||req.headers.host),q.searchParams.get('send')||req.query?.send))}
 try{const b=await picture(code);res.statusCode=200;res.setHeader('Content-Type','image/jpeg');res.setHeader('Content-Length',b.length);res.setHeader('Cache-Control','public, max-age=31536000, immutable');res.end(b)}
 catch(x){console.error('그림',code,x);away('/og.jpg',60)}};
