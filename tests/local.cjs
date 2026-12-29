const fs = require('node:fs'), assert=require('node:assert/strict');
const {spawn} = require('node:child_process');
const {join} = require('node:path');
const cache=process.env.ARES_TEST_DEPS; const local=Boolean(cache);
const eth=require(local?join(cache,'ethers/dist/ethers.umd.js'):'ethers');
const solc=require(local?join(cache,'solc39/soljson.js'):'solc');
const oz=local?join(cache,'contracts'):'node_modules/@openzeppelin/contracts';
const anvil=process.env.ANVIL || (local?join(cache,'anvil/bin/anvil.exe'):'anvil');
const main='contracts/AresHabitatToken.sol', prefix='@openzeppelin/contracts@5.0.2/';
const compilerVersion=local?solc.cwrap('solidity_version','string',[])():solc.version(); assert.ok(compilerVersion.startsWith('0.8.39+commit.ce47f2c8')); console.log(compilerVersion);const sources={};
function add(name) {
  if (sources[name]) return;
  const content=fs.readFileSync(name===main?name:join(oz,name.slice(prefix.length)),'utf8');
  sources[name]={content};
  for(const m of content.matchAll(/^import .*?"([^"]+)";/gm)){
    const n=m[1];
    add(n.startsWith('.')?require('node:path').posix.join(require('node:path').posix.dirname(name),n):n);
  }
}
add(main);
const input=JSON.stringify({language:'Solidity',sources,settings:{evmVersion:'paris',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}});
const output=JSON.parse(local?solc.cwrap('solidity_compile','string',['string','number','number'])(input,0,0):solc.compile(input));
for (const e of output.errors||[]) console.error(e.formattedMessage);
const art=output.contracts[main].AresHabitatToken;
console.log('solc 0.8.39 | OpenZeppelin 5.0.2 | Paris | optimizer 200 | creation bytes',art.evm.bytecode.object.length/2);
let checks=0;
function eq(label,actual,expected){
  assert.equal(actual,expected,label);
  console.log(++checks,'PASS',label,'=',actual.toString());
}
async function deny(label,call,reason){
  try {await call();}catch(e){
    if(!String(e).includes(reason)) throw e;
    console.log(++checks,'PASS',label,'rejected:',reason);return;
  }
  throw Error('Unexpected acceptance of '+label);
}
const tx=async p=> (await (await p).wait());
async function run(provider){
  const [a,b,c,d,e,f,g]=await provider.listAccounts();
  const factory=new eth.ContractFactory(art.abi,art.evm.bytecode.object,a);
  const t=await factory.deploy(b.address);
  await t.waitForDeployment();
  console.log('LOCAL ONLY | chain',String((await provider.getNetwork()).chainId),'| contract',await t.getAddress());
  console.log('Local deployment tx',t.deploymentTransaction().hash);
  const review=t.connect(b), unit=10n**18n;
  eq('initial supply',await t.totalSupply(),0n);
  const now=await t.chainTime();
  await deny('old evidence',()=>t.publishReport.staticCall(now-90000n,31025),'Stale report');
  await deny('above physical cap',()=>t.publishReport.staticCall(now,31026),'Above annual cap');
  await tx(t.publishReport(now,31025));
  for(const user of [c,d,e,f,g]) await tx(t.setEligible(user.address,true));
  await deny('missing approval',()=>t.issue.staticCall(1),'Missing or spent approval');
  await deny('issuer approving own action',()=>t.approveIssue.staticCall(1,c.address,100,1),'Reviewer only');
  await deny('ineligible destination',()=>review.approveIssue.staticCall(1,a.address,100,1),'Ineligible recipient');
  await deny('overissue',()=>review.approveIssue.staticCall(1,c.address,31026,1),'Capacity exceeded or zero');
  await tx(review.approveIssue(1,c.address,100,1));
  await deny('wrong issuer',()=>review.issue.staticCall(1),'Issuer only');
  const receipt=await tx(t.issue(1)); console.log('Local issue tx',receipt.hash);
  eq('C receives 100 AHT',await t.balanceOf(c.address),100n*unit);
  await deny('repeated execution',()=>t.issue.staticCall(1),'Missing or spent approval');
  await deny('repeated request',()=>review.approveIssue.staticCall(1,c.address,1,1),'Invalid or reused ID');
  await deny('transfer outside register',()=>t.connect(c).transferWhole.staticCall(a.address,1),'Ineligible recipient');
  for(const user of [d,e,f,g]) await tx(t.connect(c).transferWhole(user.address,10));
  eq('holder count among C to G',(await Promise.all([c,d,e,f,g].map(x=>t.balanceOf(x.address)))).filter(x=>x>0n).length,5);
  const booking=await tx(t.connect(c).reserve(10,7)); console.log('Local booking tx',booking.hash);
  eq('C balance after booking',await t.balanceOf(c.address),53n*unit);
  eq('day 10 occupancy',await t.booked(10),1n);
  eq('day 16 occupancy',await t.booked(16),1n);
  eq('day 17 occupancy',await t.booked(17),0n);
  eq('supply after redemption',await t.totalSupply(),93n*unit);
  eq('redemption does not reopen capacity',await t.mintable(),30925n);
  await deny('insufficient balance',()=>t.connect(d).reserve.staticCall(1,11),'ERC20InsufficientBalance');
  await deny('out of range stay',()=>t.connect(d).reserve.staticCall(365,2),'Outside service year');
  // Separate snapshot so the oversubscription test leaves the walkthrough untouched.
  const snapshot=await provider.send('evm_snapshot',[]);
  await tx(review.approveIssue(3,c.address,32,1));
  await tx(t.issue(3));
  for(let i=0;i<85;i++) await tx(t.connect(c).reserve(22,1));
  eq('daily limit reached',await t.booked(22),85n);
  await deny('86th room on same day',()=>t.connect(d).reserve.staticCall(22,1),'Day full');
  await deny('partially full stay',()=>t.connect(d).reserve.staticCall(21,2),'Day full');
  eq('no partial reservation',await t.booked(21),0n);
  eq('no charge on rejection',await t.balanceOf(d.address),10n*unit);
  await provider.send('evm_revert',[snapshot]);
  await tx(review.approveIssue(2,c.address,5,1));
  const jump=async sec=>{await provider.send('evm_increaseTime',[sec]);await provider.send('evm_mine',[]);};
  await jump(86401);
  await deny('approval past report validity',()=>t.issue.staticCall(2),'Check evidence');
  await tx(t.publishReport(await t.chainTime(),90));
  eq('reduced ceiling halts issuance',await t.mintable(),0n);
  await deny('superseded report',()=>t.issue.staticCall(2),'Check evidence');
  await deny('operations hold',()=>t.connect(c).reserve.staticCall(1,1),'Operations on hold');
  await jump(7*86400);
  await tx(t.publishReport(await t.chainTime(),31025));
  await deny('day already started',()=>t.connect(c).reserve.staticCall(1,1),'Day already started');
  eq('unused days reduce mintable supply',await t.mintable(),30755n);
  await jump(365*86400);
  await deny('expired series',()=>t.connect(c).transferWhole.staticCall(d.address,1),'Series expired');
  console.log('All',checks,'checks passed. Simulated roles only. Rejections use eth_call, not mined transactions.');
}
(async()=>{
  const port=19876;
  const proc=spawn(anvil,['--host','127.0.0.1','--port',String(port),'--chain-id','31337','--silent'],{stdio:'ignore',windowsHide:true});
  let launchError;
  proc.on('error',e=>launchError=e);
  let provider;
  try {
    for(let i=0;i<100;i++){
      await new Promise(r=>setTimeout(r,60));
      if(launchError)throw launchError;
      if(proc.exitCode!==null)throw Error('Anvil stopped. Check port 19876.');
      try{if((await fetch('http://127.0.0.1:'+port,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})}).then(r=>r.json())).result==='0x7a69')break;}catch{}
      if(i===99)throw Error('Local test chain unavailable');
    }
    if(proc.exitCode!==null)throw Error('Anvil failed to start');
    provider=new eth.JsonRpcProvider('http://127.0.0.1:'+port,31337,{batchMaxCount:1,cacheTimeout:-1});
    provider.pollingInterval=60;
    await run(provider);
  } finally {provider?.destroy();proc.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});


