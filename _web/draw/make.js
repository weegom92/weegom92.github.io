/* 공유 그림을 모두 토막으로 만들어 새 폴더 out-<그림 판>/ 에 놓는다. 바탕에 바뀌는 자리만 얹는 방식이라 어떤 결과든 몇 묶음만 이으면 된다.
   m 바탕 m0, 점수와 사이 a/점수-사이, 사람 g/m, 말풍선 bb/종-사이(또는 r), 아이 b/모습-사이(또는 r)
   s 바탕 s0/이야기-성별, 말풍선 ss/이야기-종, 아이 sb/이야기-모습, 남자일 때만 달라지는 자리 sm/이야기-모습
   y 바탕 y0/r|q, 글 yt/해-별, 아이 yb/모습-r|q   o 바탕 o0/r|q-성별, 글 ot/해-별   n 바탕 n0, 글 nt/번호, 아이 nb/모습   f 바탕 f0, 아이 fb/모습   c 바탕 c0, 글 ct/번호 */
const T=require('./lib.js'),fs=require('fs'),cp=require('child_process'),A=T.A;
const{looks:LK,ver}=require(T.LIB+'data.json'),O=T.PK?__dirname+'/out/':`${__dirname}/out-${ver}/`;
const ARTS=Object.values(A.PAST).flat().map(p=>p.art),RELS=Object.keys(A.REL),YRS=[2026,2027,2028,2029,2030,2031],R=n=>[...Array(n).keys()],LKS=LK.map((n,i)=>A.SPR[n]?i:-1).filter(i=>i>=0);
const spOf=i=>({c:'cat',c2:'cat',d:'dog',d2:'dog'})[A.SPR[LK[i]][0]]||'etc',SPS=['cat','dog','etc'],REF=Object.fromEntries(SPS.map(s=>[s,LKS.find(i=>spOf(i)==s)]));
const put=(f,L)=>{const d=O+f.split('/').slice(0,-1).join('/');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(O+f+'.bin',T.pack(L));return L},all=S=>S.map((b,i)=>[i,b]),lay=(S,...L)=>{const z=[...S];for(const l of L)for(const[i,b]of l)z[i]=b;return z},yv=y=>y==2027?'r':'q',vy=v=>v=='r'?2027:2028;
const jobs={
 async m1(){const B=await T.segs('m-50-hap-0-f-r',true);put('m0',all(B));const UA=new Set,AA={};for(const sc of R(101))for(const r of RELS){const d=put(`a/${sc}-${r}`,T.diff(await T.segs(`m-${sc}-${r}-0-f-r`,true),B));d.forEach(([i])=>UA.add(i));if(sc==50)AA[r]=d}
  put('g/m',T.diff(await T.segs('m-50-hap-0-m-r',true),B));
  for(const r of[...RELS,'r']){const code=l=>r=='r'?`m-50-hap-${l}-f-r`:`m-50-${r}-${l}-f`,BB={};for(const s of SPS)BB[s]=put(`bb/${s}-${r}`,T.diff(await T.segs(code(REF[s]),true),B).filter(([i])=>!UA.has(i)));for(const l of LKS)put(`b/${l}-${r}`,T.diff(await T.segs(code(l)),lay(B,AA[r]||[],BB[spOf(l)])))}},
 async rest(){for(const v of['r','q']){const B=await T.segs(`y-${vy(v)}-0-0`,true);put('y0/'+v,all(B));for(const y of YRS)if(yv(y)==v)for(const k of R(A.YT.length))put(`yt/${y}-${k}`,T.diff(await T.segs(`y-${y}-${k}-0`,true),B));for(const l of LKS)put(`yb/${l}-${v}`,T.diff(await T.segs(`y-${vy(v)}-0-${l}`),B));
   for(const g of'fm')put(`o0/${v}-${g}`,all(await T.segs(`o-${vy(v)}-0-${g}`)));const OB=await T.segs(`o-${vy(v)}-0-f`);for(const y of YRS)if(yv(y)==v)for(const k of R(A.OT.length))put(`ot/${y}-${k}`,T.diff(await T.segs(`o-${y}-${k}-f`),OB))}
  {const B=await T.segs('n-0-0',true);put('n0',all(B));for(const i of R(A.NA1.length))put('nt/'+i,T.diff(await T.segs(`n-${i}-0`,true),B));for(const l of LKS)put('nb/'+l,T.diff(await T.segs('n-0-'+l),B))}
  {const B=await T.segs('f-0',true);put('f0',all(B));for(const l of LKS)put('fb/'+l,T.diff(await T.segs('f-'+l),B))}
  {const B=await T.segs('c-0');put('c0',all(B));for(const i of R(A.COOK.length))put('ct/'+i,T.diff(await T.segs('c-'+i),B))}},
 /* 포춘쿠키 글만 다시: node make.js ck n of */
 async ck(n,of){const S=await T.segs('c-0');if(n==0)put('c0',all(S));for(const i of R(A.COOK.length))if(i%of==n)put('ct/'+i,T.diff(await T.segs('c-'+i),S))},
 async s(n,of){const J=[];for(const[q,a]of ARTS.entries()){if(q%of!=n)continue;const F=await T.segs(`s-${a}-0-f`,true),M=await T.segs(`s-${a}-0-m`,true),SS={};put(`s0/${a}-f`,all(F));put(`s0/${a}-m`,all(M));for(const s of SPS)SS[s]=put(`ss/${a}-${s}`,T.diff(await T.segs(`s-${a}-${REF[s]}-f`,true),F));
   for(const l of LKS){const s=SS[spOf(l)],b=put(`sb/${a}-${l}`,T.diff(await T.segs(`s-${a}-${l}-f`),lay(F,s))),x=T.diff(await T.segs(`s-${a}-${l}-m`),lay(M,s,b));if(x.length){put(`sm/${a}-${l}`,x);J.push(a+'-'+l)}}console.log('s',a,process.uptime()|0)}
  fs.writeFileSync(O+`joint-${n}.json`,JSON.stringify(J))}};
const[,,k,...a]=process.argv;
if(k)jobs[k](...a.map(Number)).then(()=>console.log(k,'끝',process.uptime()|0,'초')).catch(e=>{console.log('STOP',k,e.message);process.exit(1)});
else{fs.mkdirSync(O,{recursive:true});if(fs.existsSync(O+'info.json')){console.log('이미 있음',O);process.exit(0)}fs.writeFileSync(O+'head.bin',T.HEAD);
 const run=L=>new Promise((ok,no)=>{const p=cp.spawn('node',[__filename,...L],{stdio:'inherit'});p.on('exit',c=>c?no(Error(L.join())):ok())});
 (async()=>{const J=[[['m1'],['s','0','2']],[['rest'],['s','1','2']]];await Promise.all((require('os').cpus().length>3?J.flat().map(j=>[j]):J).map(async L=>{for(const j of L)await run(j)}));
  fs.writeFileSync(O+'info.json',JSON.stringify({ver,joint:[0,1].flatMap(n=>JSON.parse(fs.readFileSync(O+`joint-${n}.json`))),yrs:YRS,looks:LK.map((_,i)=>LKS.includes(i)?spOf(i):'')}));
  console.log('모두',cp.execSync(`find ${O} -name '*.bin' -printf '%s\n' | awk '{s+=$1;n++}END{print n"개",s/1048576"MB"}'`).toString().trim(),process.uptime()|0,'초')})()}
