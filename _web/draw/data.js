/* 받은 사람이 보는 쪽(/s/코드)에 쓰는 글을 미리 뽑아 서버 코드 옆에 둔다. make.js 다음에 돈다 */
const fs=require('fs'),PK=fs.existsSync(__dirname+'/cards.js'),LIB=PK?__dirname+'/':'/home/claude/web/out/api/_lib/',C=require(LIB+'cards.js'),A=require(LIB+'art.js'),{looks:LK,ver}=require(LIB+'data.json'),IN=PK?__dirname+'/out/info.json':`${__dirname}/out-${ver}/info.json`,TO=PK?__dirname+'/../server/share-data.js':'/home/claude/web/cf/server/share-data.js';
if(!fs.existsSync(IN))throw Error('지금 그림의 토막이 없다. make.js 를 먼저 돌려야 한다 '+ver);const I=JSON.parse(fs.readFileSync(IN)),JT={};for(const z of I.joint){const[a,l]=z.split('-');(JT[a]??=[]).push(+l)}
const F=['bg','d','go','cta'],D={ver,joint:JT,yrs:I.yrs,looks:I.looks,k:{}},add=(k,key,code,f=s=>s)=>{const r=C.read(code),z=D.k[k]??={...Object.fromEntries(F.map(q=>[q,r[q]])),v:{}};for(const q of F)if(z[q]!==r[q])throw Error(code+' '+q);z.v[key]=[f(r.t),f(r.alt)]};
for(const r of Object.keys(A.REL))add('m',r,`m-50-${r}-0-f`,s=>s.replace('50점','{}점'));
for(const p of Object.values(A.PAST).flat())for(const g of'fm')add('s',p.art+'-'+g,`s-${p.art}-0-${g}`);
A.YT.forEach((_,k)=>add('y',k,`y-2027-${k}-0`,s=>s.replace('2027','{}')));A.OT.forEach((_,k)=>add('o',k,`o-2027-${k}-f`,s=>s.replace('2027','{}')));
A.NA1.forEach((_,i)=>add('n',i,`n-${i}-0`));add('f','','f-0');A.COOK.forEach((_,i)=>add('c',i,`c-${i}`));
fs.writeFileSync(TO,'/* web/tiles/data.js 가 만든다. 손으로 고치지 않는다 */\nexport default '+JSON.stringify(D)+';\n');console.log('글',Object.entries(D.k).map(([k,z])=>k+Object.keys(z.v).length).join(' '),'겹침',I.joint.length,fs.statSync(TO).size);
