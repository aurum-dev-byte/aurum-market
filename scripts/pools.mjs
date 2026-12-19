// Aurum Market · Pools snapshot. Reads the last 24 hours of Uniswap swaps on Robinhood Chain and writes site/pools.json.
// Runs every ~15 minutes in GitHub Actions. Public chain data only. No keys.
import {createPublicClient,http,keccak256,toHex,toFunctionSelector,encodeFunctionData,decodeFunctionResult,decodeAbiParameters,hexToString} from 'viem';
import {mkdirSync,writeFileSync} from 'node:fs';
const RPC='https://rpc.mainnet.chain.robinhood.com';
const WETH='0x0bd7d308f8e1639fab988df18a8011f41eacad73',USDG='0x5fc5360d0400a0fd4f2af552add042d716f1d168',ZERO='0x0000000000000000000000000000000000000000';
const V3F='0x1f7d7550b1b028f7571e69a784071f0205fd2efa',PM='0x8366a39cc670b4001a1121b8f6a443a643e40951',POSM='0x58daec3116aae6d93017baaea7749052e8a04fa7',MC3='0xcA11bde05977b3631167028862bE2a173976CA11';
const pc=createPublicClient({transport:http(RPC,{timeout:30000,retryCount:6,retryDelay:2000})});
const T3=keccak256(toHex('Swap(address,address,int256,int256,uint160,uint128,int24)')),T4=keccak256(toHex('Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)'));
const low=a=>String(a||'').toLowerCase(),hx=n=>'0x'+n.toString(16),sl=t=>new Promise(z=>setTimeout(z,t));
async function logs(f,a,b){await sl(150);try{return await pc.request({method:'eth_getLogs',params:[{...f,fromBlock:hx(a),toBlock:hx(b)}]})}catch(e){if(b-a<1500)throw e;const m=Math.floor((a+b)/2);return [...await logs(f,a,m),...await logs(f,m+1,b)]}}
const A3=[{type:'function',name:'aggregate3',stateMutability:'view',inputs:[{type:'tuple[]',components:[{name:'target',type:'address'},{name:'allowFailure',type:'bool'},{name:'callData',type:'bytes'}]}],outputs:[{type:'tuple[]',components:[{name:'success',type:'bool'},{name:'returnData',type:'bytes'}]}]}];
async function mc(calls){const out=[];for(let i=0;i<calls.length;i+=120){const part=calls.slice(i,i+120);await sl(150);const d=encodeFunctionData({abi:A3,functionName:'aggregate3',args:[part.map(c=>({target:c[0],allowFailure:true,callData:c[1]}))]});
 const r=await pc.call({to:MC3,data:d});for(const x of decodeFunctionResult({abi:A3,functionName:'aggregate3',data:r.data}))out.push(x.success&&x.returnData!=='0x'?x.returnData:null)}return out}
const word=(h,i)=>h.slice(2+i*64,66+i*64),addr=(h,i)=>'0x'+word(h,i).slice(24),u=(h,i)=>BigInt('0x'+word(h,i));
const s256=w=>{let v=BigInt('0x'+w);if(v>=2n**255n)v-=2n**256n;return v};
function sym(h){if(!h)return null;try{return decodeAbiParameters([{type:'string'}],h)[0].slice(0,24)}catch{try{return hexToString(h.slice(0,66)).replace(/\0/g,'').slice(0,24)}catch{return null}}}
const feeL=f=>(f/10000).toFixed(4).replace(/0+$/,'').replace(/\.$/,'')+'%';
const isQ=a=>a===USDG||a===WETH||a===ZERO;
const top=Number(await pc.getBlockNumber());const [b1,b0]=await Promise.all([pc.getBlock({blockNumber:BigInt(top)}),pc.getBlock({blockNumber:BigInt(top-800000)})]);
const rate=800000/Number(b1.timestamp-b0.timestamp),from=Math.max(0,top-Math.round(86400*rate)),now=Number(b1.timestamp);
const span=Math.round(3600*rate),cnt=new Map();
for(const l of await logs({address:PM,topics:[T4]},top-span,top)){const k='4:'+l.topics[1];cnt.set(k,(cnt.get(k)||0)+1)}
for(let a=top-span;a<=top;a+=29000){for(const l of await logs({topics:[T3]},a,Math.min(top,a+28999))){const k='3:'+low(l.address);cnt.set(k,(cnt.get(k)||0)+1)}}
const cand=[...cnt.entries()].sort((x,y)=>y[1]-x[1]).slice(0,60).map(x=>x[0]);
const ids4=cand.filter(k=>k[0]==='4').map(k=>k.slice(2)),ad3=cand.filter(k=>k[0]==='3').map(k=>k.slice(2));
const SELPK=toFunctionSelector('poolKeys(bytes25)');
const r4=await mc(ids4.map(id=>[POSM,SELPK+id.slice(2,52).padEnd(64,'0')]));
const r3=await mc(ad3.flatMap(a=>[[a,'0x0dfe1681'],[a,'0xd21220a7'],[a,'0xddca3f43'],[a,'0xc45a0155']]));
const out={noq:0,fac:0,fee:0,thin:0,px:0,nokey:0};const P=[];
ids4.forEach((id,i)=>{const h=r4[i];if(!h){out.nokey++;return}const c0=low(addr(h,0)),c1=low(addr(h,1));if(c0===ZERO&&c1===ZERO){out.nokey++;return}P.push({v:4,id,c0,c1,fee:Number(u(h,2)),hook:low(addr(h,4))})});
ad3.forEach((a,i)=>{const t0=r3[i*4],t1=r3[i*4+1],f=r3[i*4+2],fa=r3[i*4+3];if(!t0||!t1||!f||!fa||low(addr(fa,0))!==V3F){out.fac++;return}P.push({v:3,id:a,c0:low(addr(t0,0)),c1:low(addr(t1,0)),fee:Number(u(f,0))})});
const Q=P.filter(p=>{if(!isQ(p.c0)&&!isQ(p.c1)){out.noq++;return false}if(p.fee!==8388608&&p.fee>100000){out.fee++;return false}return true});
const toks=[...new Set(Q.flatMap(p=>[p.c0,p.c1]).filter(a=>a!==ZERO))];const tm=await mc(toks.flatMap(a=>[[a,'0x95d89b41'],[a,'0x313ce567']]));
const M={[ZERO]:{s:'ETH',d:18}};toks.forEach((a,i)=>{M[a]={s:sym(tm[i*2])||a.slice(0,8),d:tm[i*2+1]?Number(u(tm[i*2+1],0)):18}});if(M[WETH])M[WETH].s='WETH';if(M[USDG])M[USDG].s='USDG';
const gp=await mc([[V3F,'0x1698ee82'+WETH.slice(2).padStart(64,'0')+USDG.slice(2).padStart(64,'0')+(500).toString(16).padStart(64,'0')]]);
const ep=low(addr(gp[0],0));const s0=await mc([[ep,'0x3850c7bd']]);const spE=Number(u(s0[0],0))/2**96;const pE=spE*spE*1e12;const ethUsd=WETH<USDG?pE:1/pE;
if(!isFinite(ethUsd)||ethUsd<=0)throw new Error('no ETH price');
const qUsd=a=>a===USDG?1:ethUsd;
const rows=[];let qi=0;
async function one(p){const L=p.v===4?await logs({address:PM,topics:[T4,p.id]},from,top):await logs({address:p.id,topics:[T3]},from,top);if(!L.length)return;
 const qa=p.c1===USDG||(p.c0!==USDG&&isQ(p.c1))?1:0;const qt=qa?p.c1:p.c0,bt=qa?p.c0:p.c1,dq=M[qt].d,d0=M[p.c0].d,d1=M[p.c1].d,qu=qUsd(qt);
 let vol=0,fees=0;for(const l of L){const v=Math.abs(Number(s256(word(l.data,qa)))/10**dq)*qu;vol+=v;const f=p.v===4?Number(BigInt('0x'+word(l.data,5))):p.fee;fees+=v*f/1e6}
 const last=L[L.length-1],sp=Number(u(last.data,2))/2**96,liq=Number(u(last.data,3)),p10=sp*sp*10**(d0-d1);const basePrice=qa?p10:1/p10,priceUsd=basePrice*qu,r=Math.sqrt(1.02)-1;
 const dy=liq*sp*r/10**d1,dx=liq/sp*r/10**d0,u0=qa?priceUsd:qu,u1=qa?qu:priceUsd,depth=dy*u1+dx*u0;
 if(!(depth>=1000)){out.thin++;return}
 if((bt===WETH||bt===ZERO)&&qt===USDG&&Math.abs(priceUsd/ethUsd-1)>0.05){out.px++;return}
 const lb=await pc.getBlock({blockNumber:BigInt(last.blockNumber)}).catch(()=>null);
 rows.push({v:p.v,id:p.id,base:bt,quote:qt,bs:M[bt].s,qs:M[qt].s,fee:p.v===4&&p.fee===8388608?'dynamic':feeL(p.fee),hook:p.v===4&&p.hook!==ZERO,price:basePrice,priceUsd,depth,vol,fees,swaps:L.length,lastAt:lb?Number(lb.timestamp):null,lastTx:last.transactionHash})}
await Promise.all([0,1,2].map(async()=>{while(qi<Q.length){const p=Q[qi++];await one(p).catch(e=>console.error('pool',p.id,e.message))}}));
rows.sort((a,b)=>b.depth-a.depth);
const doc={v:1,chain:4663,block:top,at:now,eth_usd:ethUsd,window_hours:24,out,rows};
mkdirSync('site',{recursive:true});writeFileSync('site/pools.json',JSON.stringify(doc));writeFileSync('site/index.html','<!doctype html><meta charset="utf-8"><title>Aurum Market data</title><p>Data for useaurum.dev: <a href="pools.json">pools.json</a></p>');
console.log('pools',rows.length,'block',top);
