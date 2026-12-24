/* 공유 그림(1200x600)과 받은 사람이 보는 쪽의 내용. 주소에는 점수, 사이, 고른 모습만 들어간다. 이름과 생일은 담지 않는다
   m-점수-사이-모습-성별[-r]  s-이야기-모습-성별  y-해-별-모습  o-해-별-성별  n-첫인상-모습  f-모습  c-글 */
const A=require('./art.js'),{looks:LK,glyphs:GL}=require('./data.json');
const W=1200,H=600,INK='#14122b',LIME='#d9ff43',BLUE='#2f4bff',SITE='petunse.vercel.app';
/* 글씨: 미리 바꿔둔 외곽선을 자리에 놓는다. ls 는 글자 사이(글자 크기의 몇 배) */
const wid=(k,s,f,ls=0)=>[...s].reduce((w,c)=>w+(GL[k].g[c]?.[0]??500)/1000*f+ls*f,0);
const T=(k,s,x,y,f,{c='#fff',a='start',ls=-.03}={})=>{const q=GL[k],z=f/q.u;let w=a=='middle'?-wid(k,s,f,ls)/2:a=='end'?-wid(k,s,f,ls):0,t='';for(const ch of s){const g=q.g[ch];if(g?.[1])t+=`<path transform="translate(${(w/z).toFixed(1)} 0)" d="${g[1]}"/>`;w+=(g?.[0]??500)/1000*f+ls*f}return`<g transform="translate(${x} ${y}) scale(${z.toFixed(5)} ${(-z).toFixed(5)})" fill="${c}">${t}</g>`};
const un=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
/* 장면 속의 <text> 도 외곽선으로 */
const outl=s=>s.replace(/<text ([^>]*)>([^<]*)<\/text>/g,(_,q,t)=>{const v=(n,d)=>(q.match(new RegExp('(?:^| )'+n+'="([^"]*)"'))||[0,d])[1];return T(/Gaegu/.test(v('font-family',''))?'G7':+v('font-weight',700)>650?'P8':'P6',un(t),+v('x',0),+v('y',0),+v('font-size',16),{c:v('fill',INK),a:v('text-anchor','start'),ls:0})});
const brand=(x,y,f,c,p)=>T('P8','pet',x,y,f,{c:p})+T('P8','unse-멍냥궁합',x+wid('P8','pet',f,-.03),y,f,{c});
const pill=(s,x,y,f=30,b=LIME,c=INK)=>{const w=wid('P8',s,f,-.02)+f*1.5;return`<rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${(f*1.74).toFixed(1)}" rx="${(f*.87).toFixed(1)}" fill="${b}"/>`+T('P8',s,x+f*.75,y+f*1.22,f,{c,ls:-.02})};
/* 줄 나누기: 낱말을 지키고, 문장이 끝나는 곳에서 먼저 끊고, 줄 길이를 비슷하게. 글자 크기와 줄 수도 함께 고른다 */
const splits=(w,n)=>n==1?[[w.join(' ')]]:w.length<n?[]:Array.from({length:w.length-n+1},(_,i)=>i+1).flatMap(i=>splits(w.slice(i),n-1).map(r=>[w.slice(0,i).join(' '),...r]));
const bestAt=(k,s,max,f,rows,ls)=>{let b=null;for(let n=1;n<=rows;n++)for(const L of splits(s.split(' '),n)){const W=L.map(l=>wid(k,l,f,ls)),m=Math.max(...W);if(m>max)continue;const c=W.reduce((t,w)=>t+((m-w)/m)**2*5,0)+(n-1)*.8+L.slice(0,-1).filter(l=>!/[.?!,]$/.test(l)).length*.9+L.filter(l=>/[.?!,] /.test(l)).length*2.600+(n>1&&W[n-1]<m*.42?2.500:0);if(!b||c<b.c)b={L,c}}return b};
/* P: 따로 줄을 바꿔야 하는 덩어리들 */
const fit=(k,P,max,F,rows,min=38,ls=-.03)=>{let b=null;for(let f=F;f>=min;f-=2){const R=P.map(q=>bestAt(k,q,max,f,rows,ls));if(R.some(r=>!r))continue;const L=R.flatMap(r=>r.L);if(L.length>rows)continue;const c=R.reduce((t,r)=>t+r.c,0)+(F-f)*.17;if(!b||c<b.c)b={L,f,c}}return b||{L:P,f:min}};
const lines=(k,s,x,y,max,f,o={},rows=2)=>{const r=fit(k,[].concat(s),max,f,rows);return{s:r.L.map((l,i)=>T(k,l,x,y+i*r.f*1.24,r.f,o)).join(''),n:r.L.length,f:r.f}};
const cut=(s,x,y,w,h)=>s.replace('<svg class="cut"',`<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
const seat=(q={})=>A.seat({mn:'나',pn:'우리 아이',...q});
const look=i=>{const n=LK[i];if(!n||!A.SPR[n])throw Error('look');return{br:n,sp:{c:'cat',c2:'cat',d:'dog'}[A.SPR[n][0]]||'etc'}};
const NY=y=>{if(!/^20[2-4]\d$/.test(y))throw Error('year');return y},IN=(L,i)=>{if(!/^\d+$/.test(i)||!L[i])throw Error('index');return L[i]};
/* 왼쪽 글, 오른쪽 만화 컷 */
const side=({bg,fg='#fff',pet=LIME,tag,small,big,pic,ph=300,tb=LIME,tc=INK})=>{const ph2=ph==300?468:414,pw=ph2/ph*400,px=W-56-pw,max=px-64-30,b=lines('P8',big,64,0,max,58,{c:fg},4),h=b.n*b.f*1.24+(small?44:0),top=Math.max(small?262:214,(small?372:356)-h/2);
 return{bg,s:brand(64,96,34,fg,pet)+pill(tag,64,142,30,tb,tc)+(small?T('P8',small,64,top,34,{c:fg}):'')+`<g transform="translate(0 ${(top+b.f*(small?1.12:.9)+(small?6:0)).toFixed(1)})">${b.s}</g>`+T('P8',SITE,64,548,30,{c:fg,ls:-.01})+cut(pic,px,(H-ph2)/2,pw,ph2)}};
const KINDS={
 m([sc,rel,lk,g,rb]){sc=+sc;if(sc>100||!Object.hasOwn(A.REL,rel))throw Error('m');const l=look(lk);seat({...l,mg:g=='m'?'m':'f',rb:!!rb},{s:rel});
  const k=1.84,X=464,Y=128,t=A.REL[rel][0],q=rb?'소중한 우리 인연':l.sp=='cat'?A.QUIP[rel]:A.QUIP[rel].replace('집사님','대장님').replace('집사','대장');
  const n=String(sc),b=lines('P8',t,64,0,490,46,{c:'#fff'},2),f=b.n>1?200:216,w=wid('P8',n,f,-.045);
  return{bg:BLUE,s:brand(64,92,34,'#fff',LIME)+pill('우리 궁합',64,126,30)+T('P8',n,55,b.n>1?348:358,f,{ls:-.045})+T('P8','점',55+w+14,b.n>1?348:358,80)+`<g transform="translate(0 ${b.n>1?414:434})">${b.s}</g>`+
   `<g transform="translate(${X} ${Y}) scale(${k})">${A.art('hill')}${A.bubble(286,6,q,286,100,212,25)}<g transform="translate(0 8)">${A.art('t.me')}</g>${A.art('thread')}<ellipse cx="290" cy="221.5" rx="54" ry="6" fill="#4a3530" opacity=".18"/><g transform="translate(196 36) scale(.91)">${A.art(`p.${l.sp}.${rb?'rb':rel}`)}</g></g>`+T('P8',SITE,64,574,30,{c:'#17331d',ls:-.01}),
   t:`우리 궁합은 ${sc}점, ${t}`,h:`${sc}점, ${t}`,d:'우리 아이와 나는 몇 점일까요?',go:'match',cta:'우리 궁합 무료로 보기',alt:`궁합 ${sc}점, ${t}`}},
 s([art,lk,g]){const s=Object.values(A.PAST).flat().find(p=>p.art==art);if(!s)throw Error('s');const l=look(lk);seat({...l,mg:g=='m'?'m':'f'},{});const r=art=='sea'&&g=='m'?[s.r[0].replace('해녀','해남'),s.r[1]]:s.r,P=[A.jo(r[0],'과/와'),r[1]],big=P.join(' ');
  return{...side({bg:'#ffe9bd',fg:INK,pet:'#e0524f',tag:'전생 이야기',tb:INK,tc:'#ffe27a',small:'우리는 전생에',big:P,pic:A.cutTalk({...s,r})}),t:`우리는 전생에 ${big}였대요`.replace(/(.)였대요$/,(_,c)=>A.jo(c,'이었/였')+'대요'),h:big,d:'우리 아이와 나는 전생에 무슨 사이였을까요?',go:'match',cta:'우리 전생 무료로 보기',alt:`전생의 두 사람, ${big}`}},
 y([y,k,lk]){NY(y);const l=look(lk),h=IN(A.YT,k).h;seat(l);return{...side({bg:'#ff6d4d',tag:`${y}년 신년운세`,small:'우리 아이의 새해는',big:h,ph:240,pic:A.frame('yr1',A.art('n.yr.b')+A.art((y=='2027'?'n.yr.':'n.yq.')+l.sp),'',400,240)}),t:`${y}년은 ${h}`,h,d:'우리 아이의 새해는 어떤 해일까요?',go:'year',cta:'우리 아이 신년운세 보기',alt:`${y}년 신년운세, ${h}`}},
 o([y,k,g]){NY(y);const h=IN(A.OT,k).h;seat({mg:g=='m'?'m':'f'});return{...side({bg:'#5a6bff',tag:`${y}년 신년운세`,small:'나의 새해는',big:h,ph:240,pic:A.frame('ow1',A.art('n.yr.b')+(y=='2027'?A.art('n.ys'):'')+A.art('n.yp'),'',400,240)}),t:`나의 ${y}년은 ${h}`,h,d:'내 새해는 어떤 해일까요?',go:'own',cta:'내 신년운세 보기',alt:`${y}년 신년운세, ${h}`}},
 n([i,lk]){const l=look(lk),h=IN(A.NA1,i).h;seat(l);return{...side({bg:'#5a7fd6',tag:'이름 풀이',small:'우리 아이 이름은',big:h,ph:240,pic:A.frame('nm1',A.art('n.nm.b')+T('B7','이',65,100,56,{c:INK,a:'middle',ls:0})+T('B7','름',65,156,56,{c:INK,a:'middle',ls:0})+A.art('n.nm.'+l.sp),'',400,240)}),t:`우리 아이 이름은 ${h}`,h,d:'우리 아이 이름에는 어떤 기운이 담겼을까요?',go:'name',cta:'우리 아이 이름 풀어보기',alt:`이름 풀이, ${h}`}},
 f([lk]){const l=look(lk);seat(l);return{...side({bg:'#5a43d6',tag:'가족 순위',big:'우리 집에서 누구를 제일 좋아할까?',pic:A.frame('pd',A.art('n.pd.b')+[[186,166],[78,194],[293,209]].map(([x,y])=>`<circle cx="${x}" cy="${y-27}" r="27" fill="#241a5e" stroke="${INK}" stroke-width="3.4"/>`+T('P8','?',x,y-14,36,{a:'middle',ls:0})).join('')+A.art('n.pd'),'')}),t:'우리 아이가 뽑은 우리 집 순위',h:'우리 집에서 누구를 제일 좋아할까?',d:'우리 아이의 1위는 누구일까요?',go:'fam',cta:'우리 집 순위 보기',alt:'시상대 앞에 선 아이'}},
 c([i]){const h=IN(A.COOK,i);seat();return{...side({bg:'#ffd6a8',fg:INK,pet:'#e0524f',tag:'멍냥 포춘쿠키',tb:INK,tc:'#ffe27a',big:h,ph:240,pic:A.frame('ck',A.ckArt(true),'',400,240)}),t:h,h,d:'오늘의 한 줄을 뽑아보세요.',go:'cookie',cta:'나도 쿠키 깨보기',alt:`포춘쿠키, ${h}`}}
};
/* 정해진 모양의 코드만 읽는다. 다른 글자가 하나라도 있으면 그림도 쪽도 만들지 않는다 */
const RX={m:/^(\d{1,3})-([a-z]{3,6})-(\d{1,3})-([fm])(?:-(r))?$/,s:/^([a-z]{3,8})-(\d{1,3})-([fm])$/,y:/^(20\d\d)-(\d)-(\d{1,3})$/,o:/^(20\d\d)-(\d)-([fm])$/,n:/^(\d)-(\d{1,3})$/,f:/^(\d{1,3})$/,c:/^(\d{1,2})$/};
const read=code=>{const k=String(code||''),q=/^[msyonfc]-/.test(k)&&k.length<32&&k.slice(2).match(RX[k[0]]);if(!q)throw Error('code');A.reset();return KINDS[k[0]](q.slice(1))};
const card=code=>{const r=read(code),b=outl(r.s);return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${A.defs()}</defs><rect width="${W}" height="${H}" fill="${r.bg}"/>${b}</svg>`};
module.exports={read,card,KINDS};
