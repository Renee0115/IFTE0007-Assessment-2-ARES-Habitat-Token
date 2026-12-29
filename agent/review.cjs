const fs=require('fs'),{execFileSync}=require('child_process'),e=require(process.env.AHT_ETHERS||'ethers'),abi=new e.Interface(require('./abi.json')),assert=require('assert/strict')
const target='0xfa8df26e3d515a9170f6602648b70db1751f1d1b',reviewer='0x56b0362a6f0ef228c97c2d59966feb2dffe4e2c2',issuer='0xfaf647040168a098237559ca2675bdf4ff10baa4'
const json=x=>JSON.stringify(x,null,2),save=(p,x)=>fs.writeFileSync(p,json(x))
function rpc(q){
 let req=q.map(([method,...params],id)=>({jsonrpc:'2.0',id,method,params}))
 let out=JSON.parse(execFileSync(process.platform==='win32'?'curl.exe':'curl',[...(process.platform==='win32'?['--ssl-revoke-best-effort']:[]),'-fsS','--retry','2','--max-time','30','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(req),maxBuffer:1e7}))
 return req.map(request=>{let response=out.find(v=>v.id===request.id);if(!response||response.error||response.result==null)throw Error(json(response));return {request,response}})
}
const call=(name,args,block)=>['eth_call',{to:target,data:abi.encodeFunctionData(name,args)},block]
const fields=['issuer','reviewer','reportNumber','observedAt','capacity','mintable','issued','totalSupply','redeemed','reportFresh']
const queries=(r,b)=>[['eth_chainId'],['eth_getBlockByNumber',b,false],...fields.map(f=>call(f,[],b)),call('eligible',[r.recipient],b),call('intents',[r.id],b),call('balanceOf',[r.recipient],b)]
function gate(r,log){
 const b=log[1].response.result;assert.equal(b.number,log[1].request.params[0])
 const q=queries(r,b.number);assert.deepEqual(log.map(x=>[x.request.method,...x.request.params]),q)
 const data=log.map(x=>x.response.result),read=(n,j)=>abi.decodeFunctionResult(n,data[j])
 let s=Object.fromEntries(fields.map((n,j)=>[n,String(read(n,j+2)[0])]))
 s.eligible=read('eligible',12)[0];s.intent=Array.from(read('intents',13),String);s.balance=e.formatEther(read('balanceOf',14)[0])
 let age=Number(b.timestamp)-Number(s.observedAt)
 let checks={network:r.chain===11155111&&data[0]==='0xaa36a7',contract:r.contract===target,method:r.method==='approveIssue',roles:s.issuer.toLowerCase()===issuer&&s.reviewer.toLowerCase()===reviewer,recipient:s.eligible&&![target,e.ZeroAddress].includes(r.recipient.toLowerCase()),id:Number.isSafeInteger(r.id)&&r.id>0&&s.intent[0]===e.ZeroAddress,amount:Number.isSafeInteger(r.amount)&&r.amount>0&&r.amount<=100&&r.amount<=Number(s.mintable),report:String(r.report)===s.reportNumber&&Number.isSafeInteger(r.report)&&r.report>0&&age>=0&&age<=86400&&s.reportFresh==='true',headroom:Number(s.issued)+r.amount<=Number(s.capacity)&&Number(s.capacity)<=31025}
 let failed=Object.keys(checks).filter(k=>!checks[k])
 return {block:b.number,utc:new Date(Number(b.timestamp)*1000).toISOString(),state:s,failed,decision:failed.length?'REJECT':'REVIEW_REQUIRED',proposal:failed.length?null:{from:reviewer,to:target,value:0,data:abi.encodeFunctionData('approveIssue',[r.id,r.recipient,r.amount,r.report])}}
}
const base={chain:11155111,contract:target,method:'approveIssue',id:5,recipient:'0x55fbBf12Ded29d03A4B9dE19da0C0F86D99AaFA1',amount:10,report:1}
const cases={historical:{...base,id:4,amount:100,recipient:'0x8335cA2b6cb3f533204f505dbB7639D45ae3Ec23'},candidate:base,denied:{...base,recipient:'0xa25c3de703f001e18f584d43ab7a7da92548e235'}}
async function main(){
 if(process.argv[2]==='capture'){
 let b=rpc([['eth_blockNumber']])[0].response.result
 for(let [key,r] of Object.entries(cases)){
 let log=rpc(queries(r,key==='historical'?'0xbdb365':b)),result=gate(r,log)
 fs.mkdirSync('scratch',{recursive:true});save('scratch/'+key+'.json',{r,log,result});console.log(key,result.decision,result.failed,result.utc,result.state.mintable)
 }
 }else if(process.argv[2]==='receipts'){
 const hashes=[...new Set(['0x0e99cf15b93b0fe64ad294acf19ae60ea40ca6b12c9c0881934f3e6103289c4c',...require('../evidence/events.json').result.map(x=>x.transactionHash)])]
 fs.mkdirSync('scratch',{recursive:true});save('scratch/receipts.json',rpc(hashes.map(h=>['eth_getTransactionReceipt',h])))
 const r=cases.historical;let log=rpc(queries(r,'0xbdb367'));save('scratch/after.json',{r,log,result:gate(r,log)})
 }else{
 for(const key of Object.keys(cases)){const {r,log,result}=require('../evidence/'+key+'.json');assert.deepEqual(gate(r,log),result);console.log(key,result.decision,result.failed)}
 }
}
module.exports={gate,cases,queries,rpc};if(require.main===module)main()

