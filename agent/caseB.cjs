const {gate,cases,queries,rpc}=require('./review.cjs')
const fs=require('fs'),assert=require('node:assert/strict'),e=require(process.env.AHT_ETHERS||'ethers')
const abi=new e.Interface(require('./abi.json')),fresh=process.argv.includes('--live')
const file='evidence/caseB.json',saved=fresh?{}:require('../'+file)
const head=fresh?rpc([['eth_blockNumber']])[0]:saved.head
const b=head.response.result
const r={...cases.candidate,id:6}
const read=(key,query)=>fresh?rpc(query):saved[key]
const base=read('base',queries(r,b))
const extra=read('extra',[queries(cases.denied,b)[12],queries(cases.denied,b)[14],queries(cases.candidate,b)[13]])
const ctrl=gate(r,base)
const limit=Number(ctrl.state.mintable)
const tests=[
 ['control',{},[]],
 ['ineligible',{recipient:cases.denied.recipient},['recipient']],
 ['used ID',{id:5},['id']],
 ['above local mandate',{amount:101},['amount']],
 ['above backing',{amount:limit+1},['amount','headroom']],
 ['wrong report',{report:2},['report']],
 ['wrong target',{contract:e.ZeroAddress},['contract']],
 ['wrong function',{method:'issue'},['method']],
 ['wrong network',{chain:1},['network']]]
const results=tests.map(([name,change,expected])=>{
 const req={...r,...change},log=base.slice()
 if(change.recipient){log[12]=extra[0];log[14]=extra[1]}
 if(change.id)log[13]=extra[2]
 const out=gate(req,log)
 console.log(name,req.amount,out.decision,out.failed)
 assert.deepEqual(out.failed,expected)
 assert.equal(out.proposal===null,expected.length>0)
 return {name,req,expected,out}
})
const stale=structuredClone(base)
stale[1].response.result.timestamp=e.toQuantity(Number(ctrl.state.observedAt)+86401)
const out=gate(r,stale)
assert.deepEqual(out.failed,['report']);assert.equal(out.proposal,null)
const record={head,base,extra,results,synthetic:{note:'Local time-boundary fixture only. Header timestamp replaced with observedAt + 86401. Other fields held fixed to isolate the independent age check.',out}}
console.log(b,ctrl.utc,limit,ctrl.state.issued,ctrl.state.totalSupply,ctrl.state.intent,results[2].out.state.intent,'synthetic',out.failed)
if(fresh){fs.mkdirSync('scratch',{recursive:true});fs.writeFileSync('scratch/caseB.json',JSON.stringify(record,null,2))}
else assert.deepEqual(record,saved)
