/* 공유 그림을 토막으로 만들고 다시 잇는 데 함께 쓰는 것. 저장소(_web/draw)에 옮겨 놓으면 같은 폴더의 cards.js 와 ../public/img 를 쓴다 */
const cp=require('child_process'),fs=require('fs'),PK=fs.existsSync(__dirname+'/cards.js'),LIB=PK?__dirname+'/':'/home/claude/web/out/api/_lib/';const sharp=require(PK?'sharp':'/home/claude/web/fn/node_modules/sharp');sharp.concurrency(1);
const C=require(LIB+'cards.js'),IMG=PK?__dirname+'/../public/img/':'/home/claude/web/out/img/',PNG=new Map,W=960,N=(W/32)*Math.ceil(W/32),ENC=__dirname+'/enc960';
/* 바탕에서는 아이 그림을 비워 둔다: 얹을 조각이 그 아이의 자리만큼으로 줄어든다 */
const A=require(LIB+'art.js'),NIL='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';let blank=false;
const src=fs.readFileSync(LIB+'art.js','utf8'),grab=h=>{const i=src.indexOf(h)+h.length;let d=0,j=i;for(;;j++){if(src[j]=='{')d++;if(src[j]=='}'&&!--d)break}return src.slice(i,j+1)},PETS=new Set(['BODY_=','EYE=','ACC='].flatMap(h=>[...grab(h).matchAll(/img\/([0-9a-f]+\.webp)/g)].map(m=>m[1])));
const inline=async svg=>{const L=[...new Set([...svg.matchAll(/href="img\/([0-9a-f]+\.webp)"/g)].map(m=>m[1]))];for(const n of L)if(!PNG.has(n))PNG.set(n,'data:image/png;base64,'+(await sharp(IMG+n).png({compressionLevel:1}).toBuffer()).toString('base64'));return svg.replace(/href="img\/([0-9a-f]+\.webp)"/g,(_,n)=>`href="${blank&&PETS.has(n)?NIL:PNG.get(n)}"`)};
const raw=async code=>sharp(Buffer.from((await inline(C.card(code))).replace('width="1200" height="600"',`width="${W}" height="${W/2}"`))).removeAlpha().raw().toBuffer();
const cut=b=>{const r=cp.spawnSync(ENC,{input:b,maxBuffer:1<<26}).stdout,S=[];let p=N*2;for(let i=0;i<N;i++){const l=r.readUInt16LE(i*2);S.push(r.subarray(p,p+l));p+=l}return S};
const segs=async(code,b=false)=>{blank=b;try{return cut(await raw(code))}finally{blank=false}};const HEAD=cp.spawnSync(ENC,['head']).stdout;
const join=S=>{const L=[HEAD];S.forEach((s,i)=>{L.push(s);if(i<N-1)L.push(Buffer.from([255,0xd0+i%8]))});L.push(Buffer.from([255,0xd9]));return Buffer.concat(L)};
/* 묶음: 개수(u16), [자리(u16), 길이(u16)]…, 토막들 */
const pack=L=>{const h=Buffer.alloc(2+L.length*4);h.writeUInt16LE(L.length,0);L.forEach(([i,b],n)=>{h.writeUInt16LE(i,2+n*4);h.writeUInt16LE(b.length,4+n*4)});return Buffer.concat([h,...L.map(z=>z[1])])};
const unpack=(b,S)=>{const n=b.readUInt16LE(0);let p=2+n*4;for(let k=0;k<n;k++){const i=b.readUInt16LE(2+k*4),l=b.readUInt16LE(4+k*4);S[i]=b.subarray(p,p+l);p+=l}return S};
const diff=(A,B)=>A.map((s,i)=>[i,s]).filter(([i,s])=>!s.equals(B[i]));
const same=(A,B)=>A.every((s,i)=>s.equals(B[i]));
module.exports={PK,LIB,A,same,C,raw,segs,join,pack,unpack,diff,HEAD,N,sharp};
