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
  const order='D-LOCAL-01'
  const paidPence=100000, pricePence=10000, quantity=10, id=1
  assert.equal((await provider.getNetwork()).chainId,31337n)
  assert.equal(paidPence,pricePence*quantity)
  console.log(order,'synthetic cleared GBP',paidPence/100,'holder',c.address)
  await tx(t.publishReport(await t.chainTime(),31025))
  await tx(t.setEligible(c.address,true))
  async function snapshot(stage,expected) {
    const state=await Promise.all([t.issued(),t.redeemed(),t.totalSupply(),t.balanceOf(c.address)])
    assert.deepEqual(state,[BigInt(expected[0]),BigInt(expected[1]),BigInt(expected[2])*unit,BigInt(expected[2])*unit])
    console.log(order,stage,'issued / redeemed / supply / holder',state.map((v,i)=>String(i<2?v:v/unit)).join(' / '))
  }
  await snapshot('paid',[0,0,0])
  const approval=await tx(review.approveIssue(id,c.address,quantity,1))
  assert.equal(approval.from,b.address)
  console.log('approval',approval.hash)
  await snapshot('approved',[0,0,0])
  const mint=await tx(t.issue(id))
  assert.equal(mint.from,a.address)
  console.log('issue',mint.hash)
  await snapshot('issued',[10,0,10])
  const booking=await tx(t.connect(c).reserve(10,7))
  const event=booking.logs.find(l=>l.fragment?.name==='Reserved')
  assert.deepEqual([...event.args],[c.address,10n,7n])
  for(let day=10;day<=16;day++)assert.equal(await t.booked(day),1n)
  await snapshot('reserved',[10,7,3])
  const key=booking.hash+'#'+event.index
  const confirmations=new Map()
  function reconcile(record){
    assert.equal(record.order,order)
    assert.equal(record.key,key)
    assert.equal(record.holder,event.args[0])
    assert.equal(BigInt(record.firstDay),event.args[1])
    assert.equal(BigInt(record.nights),event.args[2])
    assert.ok(!confirmations.has(key),'duplicate')
    confirmations.set(key,record)
  }
  const stay={order,key,holder:c.address,firstDay:10,nights:7,status:'simulated stay only'}
  assert.throws(()=>reconcile({...stay,nights:6}),assert.AssertionError)
  reconcile(stay)
  assert.throws(()=>reconcile(stay),/duplicate/)
  assert.equal(confirmations.size,1)
  console.log(JSON.stringify(stay))
  await snapshot('simulated fulfilment',[10,7,3])
  console.log('PASS: mismatched stay and duplicate rejected. One confirmation. Remaining credit 3 AHT.')
}
(async()=>{
  const port=19879;
  const proc=spawn(anvil,['--host','127.0.0.1','--port',String(port),'--chain-id','31337','--silent'],{stdio:'ignore',windowsHide:true});
  let launchError;
  proc.on('error',e=>launchError=e);
  let provider;
  try {
    for(let i=0;i<100;i++){
      await new Promise(r=>setTimeout(r,60));
      if(launchError)throw launchError;
      if(proc.exitCode!==null)throw Error('Anvil stopped. Check port 19879.');
      try{if((await fetch('http://127.0.0.1:'+port,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})}).then(r=>r.json())).result==='0x7a69')break;}catch{}
      if(i===99)throw Error('Local test chain unavailable');
    }
    if(proc.exitCode!==null)throw Error('Anvil failed to start');
    provider=new eth.JsonRpcProvider('http://127.0.0.1:'+port,31337,{batchMaxCount:1,cacheTimeout:-1});
    provider.pollingInterval=60;
    await run(provider);
  } finally {provider?.destroy();proc.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});


