/* petunse 로그인과 기록 저장 (클라우드플레어 Pages Functions + D1)
   카카오에서 받는 것은 회원번호와 닉네임뿐이고, 카카오 토큰은 본인인지 확인한 그 자리에서 버린다.
   기록은 사람마다 열쇠(k)별로 글자 그대로 넣어 두고, 판 번호(r)로 어느 쪽이 새것인지 가린다.
   비밀 값(KAKAO_KEY, KAKAO_SECRET)은 이 저장소에 적지 않는다. 클라우드플레어 설정에만 넣는다. */
const DAY=864e5,LIFE=180*DAY,AGREE='1';
const KEYS=/^(?:mn-(?:mine|match|yeop|book|log|pay|tcr|cur|hall|day|rep|ms|ox|psp|pun|pgn|ckl)|f\.[0-9a-f]{16})$/;
const MAXV=4e5,MAXB=12e5,MAXU=4e6,MAXN=80,MAXW=4000;
const SCHEMA=[
"CREATE TABLE IF NOT EXISTS u(id TEXT PRIMARY KEY,kid TEXT NOT NULL UNIQUE,n TEXT NOT NULL DEFAULT '',r INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL,s INTEGER NOT NULL,a TEXT NOT NULL,dy TEXT NOT NULL DEFAULT '',w INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID",
"CREATE TABLE IF NOT EXISTS s(h TEXT PRIMARY KEY,u TEXT NOT NULL,e INTEGER NOT NULL) WITHOUT ROWID",
"CREATE INDEX IF NOT EXISTS s_u ON s(u)",
"CREATE TABLE IF NOT EXISTS d(u TEXT NOT NULL,k TEXT NOT NULL,r INTEGER NOT NULL,v TEXT,t INTEGER NOT NULL,PRIMARY KEY(u,k))"];
let ready=null;
const prep=env=>ready??=env.DB.batch(SCHEMA.map(q=>env.DB.prepare(q))).catch(e=>{ready=null;throw e});

const SEC={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const send=(b,s,h,ck)=>{const H=new Headers({...SEC,...h});ck.forEach(c=>H.append('Set-Cookie',c));return new Response(b,{status:s,headers:H})};
const json=(o,s=200,ck=[])=>send(JSON.stringify(o),s,{'Content-Type':'application/json; charset=utf-8'},ck);
const away=(to,ck=[])=>send(null,302,{Location:to},ck);

const cook=q=>Object.fromEntries((q.headers.get('Cookie')||'').split(/;\s*/).map(c=>{const i=c.indexOf('=');return[c.slice(0,i),c.slice(i+1)]}).filter(([k])=>k));
const PB='; Path=/; Secure; SameSite=Lax',AGE=LIFE/1e3;
/* __Host-pt 는 화면 코드가 읽을 수 없는 열쇠, pt_in 은 '로그인한 적 있음'만 알려주는 표시 */
const setIn=t=>[`__Host-pt=${t}${PB}; HttpOnly; Max-Age=${AGE}`,`pt_in=1${PB}; Max-Age=${AGE}`];
const outIn=[`__Host-pt=${PB}; HttpOnly; Max-Age=0`,`pt_in=${PB}; Max-Age=0`];
const outSt='pt_st=; Path=/api; Secure; SameSite=Lax; Max-Age=0';

const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const rnd=n=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

/* 누구인가: 쿠키의 열쇠는 지문(SHA-256)으로만 저장돼 있다 */
async function who(q,env){const t=cook(q)['__Host-pt'];if(!t||!/^[\w-]{40,60}$/.test(t))return null;
 const z=await env.DB.prepare('SELECT s.h,s.e,u.id,u.kid,u.n,u.r,u.dy,u.w FROM s JOIN u ON u.id=s.u WHERE s.h=? AND s.e>?').bind(await sha(t),Date.now()).first();return z&&{...z,t}}

const KAUTH=e=>e.KAUTH||'https://kauth.kakao.com',KAPI=e=>e.KAPI||'https://kapi.kakao.com',BACK=u=>u.origin+'/api/kakao';
/* pt_st = 임의의 글자.할 일(i 로그인, b 탈퇴).동의한 안내의 판 번호. 화면 코드가 넣고, 돌아왔을 때 맞춰 본다 */
const ST=/^([\w-]{20,64})\.([ib])\.(\w{0,4})$/;
function login(q,env,u){const m=(cook(q).pt_st||'').match(ST);if(!m)return away('/?in=x');if(!env.KAKAO_KEY)return away('/?in=off');
 return away(`${KAUTH(env)}/oauth/authorize?${new URLSearchParams({client_id:env.KAKAO_KEY,redirect_uri:BACK(u),response_type:'code',state:m[1]})}`)}

async function kakao(q,env,u){const Q=u.searchParams,m=(cook(q).pt_st||'').match(ST),bad=w=>away('/?in='+w,[outSt]);
 if(!m||Q.get('state')!==m[1])return bad('x');const[,,mode,ag]=m;
 if(Q.get('error')||!Q.get('code'))return bad(Q.get('error')=='access_denied'?(mode=='b'?'nb':'no'):'x');
 const T=await fetch(KAUTH(env)+'/oauth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=utf-8'},body:new URLSearchParams({grant_type:'authorization_code',client_id:env.KAKAO_KEY,redirect_uri:BACK(u),code:Q.get('code'),...(env.KAKAO_SECRET?{client_secret:env.KAKAO_SECRET}:{})})}),j=await T.json().catch(()=>({}));
 if(!T.ok||!j.access_token){console.error('카카오 토큰',T.status,j.error,j.error_code);return bad('x')}
 const H={Authorization:'Bearer '+j.access_token},R=await fetch(KAPI(env)+'/v2/user/me?property_keys='+encodeURIComponent('["kakao_account.profile"]'),{headers:H}),me=await R.json().catch(()=>null);
 if(!R.ok||!me?.id){console.error('카카오 사용자',R.status,me?.code);return bad('x')}
 const kid=String(me.id),nick=String(me.kakao_account?.profile?.nickname||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,40),now=Date.now();
 await prep(env);
 if(mode=='b'){const z=await who(q,env);if(!z||z.kid!==kid)return bad('xb');
  await fetch(KAPI(env)+'/v1/user/unlink',{method:'POST',headers:H}).then(r=>{if(!r.ok)console.error('연결 끊기',r.status)}).catch(()=>{});
  await env.DB.batch(['DELETE FROM d WHERE u=?','DELETE FROM s WHERE u=?','DELETE FROM u WHERE id=?'].map(s=>env.DB.prepare(s).bind(z.id)));return away('/?in=bye',[outSt,...outIn])}
 const get=()=>env.DB.prepare('SELECT id FROM u WHERE kid=?').bind(kid).first();let z=await get();
 if(!z){if(ag!==AGREE)return bad('ag');
  await env.DB.prepare('INSERT INTO u(id,kid,n,c,s,a) VALUES(?,?,?,?,?,?) ON CONFLICT(kid) DO NOTHING').bind('k'+rnd(9),kid,nick,now,now,AGREE+'@'+now).run();z=await get()}
 else await env.DB.prepare('UPDATE u SET n=?,s=? WHERE id=?').bind(nick,now,z.id).run();
 const t=rnd(32),h=await sha(t);
 await env.DB.batch([env.DB.prepare('DELETE FROM s WHERE u=?1 AND (e<?2 OR h NOT IN (SELECT h FROM s WHERE u=?1 ORDER BY e DESC LIMIT 9))').bind(z.id,now),env.DB.prepare('INSERT INTO s(h,u,e) VALUES(?,?,?)').bind(h,z.id,now+LIFE)]);
 return away('/?in=1',[outSt,...setIn(t)])}

/* 불러오기: r 보다 새로 바뀐 것만 준다 */
async function read(q,env,u){const z=await who(q,env);if(!z)return json({e:'out'},401,cook(q).pt_in?outIn:[]);
 const k=u.searchParams.get('k'),r=Math.max(0,parseInt(u.searchParams.get('r'))||0);
 const L=(await(k?env.DB.prepare('SELECT k,r,v FROM d WHERE u=? AND k=?').bind(z.id,k):env.DB.prepare('SELECT k,r,v FROM d WHERE u=? AND r>?').bind(z.id,r)).all()).results,now=Date.now(),ck=[];
 if(z.e<now+LIFE-20*DAY){await env.DB.batch([env.DB.prepare('UPDATE s SET e=? WHERE h=?').bind(now+LIFE,z.h),env.DB.prepare('UPDATE u SET s=? WHERE id=?').bind(now,z.id)]);ck.push(...setIn(z.t))}
 return json({u:z.id,n:z.n,r:z.r,d:Object.fromEntries(L.map(o=>[o.k,[o.r,o.v]]))},200,ck)}

/* 저장하기: {b:{열쇠:내가 알던 판}, s:{열쇠:새 값}}. 그 사이 다른 기기에서 바뀐 것은 저장하지 않고 no 로 돌려준다 */
async function write(q,env,u){if(q.headers.get('Origin')!==u.origin)return json({e:'origin'},403);
 if(!/^application\/json\b/.test(q.headers.get('Content-Type')||''))return json({e:'type'},415);
 if(+(q.headers.get('Content-Length')||0)>MAXB*3)return json({e:'big'},413);
 const z=await who(q,env);if(!z)return json({e:'out'},401,cook(q).pt_in?outIn:[]);
 const tx=await q.text();if(tx.length>MAXB)return json({e:'big'},413);let B;try{B=JSON.parse(tx)}catch{return json({e:'bad'},400)}
 const S=B?.s&&typeof B.s=='object'?B.s:{},K=Object.keys(S);if(!K.length)return json({r:z.r,ok:{},no:{}});
 if(K.length>60||K.some(k=>!KEYS.test(k)||S[k]!==null&&(typeof S[k]!='string'||S[k].length>MAXV)))return json({e:'bad'},400);
 const now=Date.now(),dy=new Date(now+324e5).toISOString().slice(0,10);if(z.dy===dy&&z.w>=MAXW)return json({e:'many'},429);
 if(tx.length>5e4){const c=await env.DB.prepare('SELECT COUNT(*) n,COALESCE(SUM(LENGTH(v)),0) z FROM d WHERE u=?').bind(z.id).first();if(c.n>MAXN||c.z+tx.length>MAXU)return json({e:'full'},413)}
 const base=k=>{const n=B.b?.[k];return Number.isSafeInteger(n)&&n>0?n:0},P=[env.DB.prepare('UPDATE u SET r=r+1,s=?1,w=CASE WHEN dy=?2 THEN w+1 ELSE 1 END,dy=?2 WHERE id=?3 RETURNING r').bind(now,dy,z.id)];
 for(const k of K)P.push(k[0]=='f'&&S[k]===null?env.DB.prepare('DELETE FROM d WHERE u=? AND k=?').bind(z.id,k):
  base(k)?env.DB.prepare('UPDATE d SET r=(SELECT r FROM u WHERE id=?1),v=?2,t=?3 WHERE u=?1 AND k=?4 AND r=?5').bind(z.id,S[k],now,k,base(k)):
  env.DB.prepare('INSERT INTO d(u,k,r,v,t) VALUES(?1,?4,(SELECT r FROM u WHERE id=?1),?2,?3) ON CONFLICT(u,k) DO NOTHING').bind(z.id,S[k],now,k));
 const R=await env.DB.batch(P),r=R[0].results?.[0]?.r;if(!r)return json({e:'out'},401,outIn);
 const ok={},no={};K.forEach((k,i)=>{if(R[i+1].meta.changes||k[0]=='f')ok[k]=r;else no[k]=[0,null]});const N=Object.keys(no);
 if(N.length)for(const o of(await env.DB.prepare(`SELECT k,r,v FROM d WHERE u=? AND k IN (${N.map(()=>'?').join()})`).bind(z.id,...N).all()).results)no[o.k]=[o.r,o.v];
 return json({r,ok,no})}

async function out(q,env,u){if(q.headers.get('Origin')!==u.origin)return json({e:'origin'},403);const t=cook(q)['__Host-pt'];if(t)await env.DB.prepare('DELETE FROM s WHERE h=?').bind(await sha(t)).run();return json({ok:1},200,outIn)}

export async function api(q,env){const u=new URL(q.url),p=u.pathname.replace(/^\/api\/?/,''),m=q.method,f={'GET login':login,'GET kakao':kakao,'GET me':read,'PUT me':write,'POST out':out}[m+' '+p];
 if(!f)return json({e:'none'},404);
 try{return await f(q,env,u)}catch(x){console.error(m,p,x?.message||x);return p=='login'||p=='kakao'?away('/?in=x',[outSt]):json({e:'err'},500)}}
