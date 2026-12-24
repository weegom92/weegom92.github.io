/* 카카오톡 공유하기. 아래 키는 화면에 드러나도 되는 자바스크립트 키이고, 카카오 개발자 사이트에 등록한 주소에서만 동작한다.
   새 주소를 쓰게 되면 카카오 쪽(자바스크립트 SDK 도메인, 웹 도메인)에 먼저 등록하고 HOST 에 더한다 */
(()=>{const HOST=['petunse.vercel.app'];if(!HOST.includes(location.hostname))return;
const S=location.origin+'/',V='881a4f',U=navigator.userAgent,talk=/KAKAOTALK/i.test(U)&&/Android/i.test(U);
const pic=c=>`${S}s/${c}.jpg?v=${V}`;let P;
const load=()=>P||(P=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';s.integrity='sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';s.crossOrigin='anonymous';
 s.onload=()=>{try{Kakao.isInitialized()||Kakao.init('1b5232cee296ed9f63526439640ca4ef');ok(Kakao)}catch(e){no(e)}};s.onerror=()=>{P=null;s.remove();no(Error('kakao'))};document.head.append(s)}));
/* 코드 첫 글자마다: 단추가 여는 곳과 단추 글 */
const GO={m:['match','우리도 궁합 보기'],s:['match','우리 전생 보기'],y:['year','우리 아이 새해 보기'],o:['own','내 새해 보기'],n:['name','이름 풀어보기'],f:['fam','우리 집 순위 보기'],c:['cookie','나도 쿠키 깨보기']};
const feed=(m,code)=>{let[t,...d]=m.split('\n');if(!d.length){const q=t.match(/^(.+?) (“.+”)$/);if(q){t=q[1];d=[q[2]]}}
 const[go,b]=GO[code[0]],L=w=>({mobileWebUrl:w,webUrl:w});
 return{objectType:'feed',content:{title:t,...(d.length?{description:d.join('\n')}:{}),imageUrl:pic(code),imageWidth:1200,imageHeight:600,link:L(S+'s/'+code)},buttons:[{title:b,link:L(S+'?go='+go)}],installTalk:true}};
/* 보낼 사람을 고르는 화면이 열리면 true. 카톡 안에서 아무 일도 없으면 false 를 주고, 부른 쪽이 복사 창을 연다 */
const send=async(m,code)=>{let K;try{K=await Promise.race([load(),new Promise((_,no)=>setTimeout(no,6000))])}catch{return false}
 const gone=talk?new Promise(ok=>{const y=()=>ok(true);addEventListener('pagehide',y,{once:true});addEventListener('blur',y,{once:true});document.addEventListener('visibilitychange',y,{once:true});setTimeout(ok,4500,false)}):true;
 try{K.Share.sendDefault(feed(m,code))}catch(e){return false}return gone};
window.KTALK={talk,v:V,load,send};
/* 안드로이드 카톡 안에서는 단추를 바로 눌러도 되게 미리 준비한다: 카카오 코드, 그리고 단추가 보일 때 그 결과 그림 */
if(talk){const W=new Set,go=()=>{setTimeout(()=>load().catch(()=>{}),1200);
 const io=new IntersectionObserver(L=>{for(const{isIntersecting:i,target:e}of L){const c=e.dataset.share;if(i&&c&&!W.has(c)){W.add(c);new Image().src=pic(c)}}});
 const see=()=>document.querySelectorAll('[data-share]').forEach(e=>io.observe(e));see();new MutationObserver(see).observe(document.body,{childList:true,subtree:true})};
 document.readyState=='complete'?go():addEventListener('load',go)}
})();
