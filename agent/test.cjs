const {gate,cases}=require('./review.cjs'),assert=require('node:assert/strict'),e=require(process.env.AHT_ETHERS||'ethers'),abi=new e.Interface(require('./abi.json'))
const receipts=require('../evidence/receipts.json').map(x=>x.response.result)
assert(receipts.every(x=>x.status==='0x1'))
const before=require('../evidence/historical.json'),after=require('../evidence/after.json'),good=require('../evidence/candidate.json'),bad=require('../evidence/denied.json')
for(const x of [before,after,good,bad])assert.deepEqual(gate(x.r,x.log),x.result)
assert.equal(good.result.decision,'REVIEW_REQUIRED')
assert.deepEqual(bad.result.failed,['recipient'])
assert.deepEqual(after.result.failed,['id'])
for(const change of [{contract:e.ZeroAddress},{method:'issue'},{amount:101},{report:2},{chain:1}])assert.equal(gate({...good.r,...change},good.log).proposal,null)
const stale=structuredClone(good.log);stale[1].response.result.timestamp=e.toQuantity(Number(good.result.state.observedAt)+86401)
assert(gate(good.r,stale).failed.includes('report'))
const r=before.r,s=before.result.state,t=after.result.state
assert.equal(before.result.decision,'REVIEW_REQUIRED')
assert.equal(Number(t.balance)-Number(s.balance),100);assert.equal(Number(t.issued)-Number(s.issued),100);assert.equal(BigInt(t.totalSupply)-BigInt(s.totalSupply),e.parseEther('100'))
assert.deepEqual(t.intent,[r.recipient,'100','1','true'])
for(let [name,signer] of [['IssueApproved',s.reviewer],['Issued',s.issuer]]){
 let found=receipts.filter(x=>x.from===signer.toLowerCase()&&x.logs.some(l=>{if(l.address!==r.contract)return false;let p=abi.parseLog(l);return p?.name===name&&p.args.id===4n&&p.args.recipient===r.recipient&&p.args.amount===100n&&(name==='Issued'||p.args.report===1n)}))
 assert.equal(found.length,1);console.log(name,found[0].transactionHash)
}
console.log('PASS: receipt reconciliation, offline replay, recipient, spent ID, target, method, amount, report, chain and stale evidence checks.')

