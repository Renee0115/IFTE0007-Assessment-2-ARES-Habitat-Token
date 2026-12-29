const assert=require('assert/strict'),e=require(process.env.AHT_ETHERS||'ethers'),abi=new e.Interface(require('./abi.json'))
const pre=require('../evidence/preflight5-0xbdc5de.json'),{r,result}=pre
assert.deepEqual(require('./review.cjs').gate(r,pre.log),result)
assert.equal(result.decision,'REVIEW_REQUIRED')
const get=(log,id)=>log[1].res.find(x=>x.id===id).result
let data=require('../evidence/05_issue.json'),a=get(require('../evidence/05_approval_receipt.json'),0),b=get(data,0)
assert(Number(result.block)<Number(a.blockNumber)&&Number(a.blockNumber)<Number(b.blockNumber))
for(const [tx,name,role] of [[a,'IssueApproved','reviewer'],[b,'Issued','issuer']]){
assert.equal(tx.status,'0x1');assert.equal(tx.from,result.state[role].toLowerCase())
let logs=tx.logs.filter(l=>l.address===r.contract).map(l=>abi.parseLog(l))
let v=logs.find(p=>p.name===name).args
assert.equal(v.id,5n);assert.equal(v.recipient,r.recipient);assert.equal(v.amount,10n)
if(tx===a)assert.equal(v.report,1n)
else assert(logs.some(p=>p.name==='Transfer'&&p.args.from===e.ZeroAddress&&p.args.to===r.recipient&&p.args.value===e.parseEther('10')))
console.log(name,Number(tx.blockNumber),tx.transactionHash)
}
for(let n of [0,1]){
let row=['balanceOf','totalSupply','issued','redeemed','mintable','intents'].map((f,j)=>{let id=1+n*6+j;assert.equal(Number(data[1].req[id].params[1]),Number(b.blockNumber)-1+n);let v=abi.decodeFunctionResult(f,get(data,id));return j<2?Number(e.formatEther(v[0])):j===5?v.spent:Number(v[0])})
console.log(row);assert.deepEqual(row,n?[93,403,410,7,30615,true]:[83,393,400,7,30625,false])
}
