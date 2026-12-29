const fs=require('fs'),e=require(process.env.AHT_ETHERS||'ethers'),assert=require('assert/strict'),i=new e.Interface(require('./abi.json')),x=require('../evidence/caseB.json')
const req=x.results.slice(0,6).map(({req:r},id)=>({jsonrpc:'2.0',id,method:'eth_call',params:[{from:x.results[0].out.state.reviewer,to:r.contract,data:i.encodeFunctionData('approveIssue',[r.id,r.recipient,r.amount,r.report])},x.head.response.result]}))
const live=process.argv.includes('--live')
let response
if(live){
 response=JSON.parse(require('child_process').execFileSync('curl.exe',['--ssl-revoke-best-effort','-fsS','--max-time','20','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(req)}))
 fs.writeFileSync('scratch/comparison.json',JSON.stringify({req,response},null,2))
}else{let log=require('../evidence/comparison.json');assert.deepEqual(req,log.req);response=log.response}
let actual=req.map(q=>{let v=response.find(x=>x.id===q.id);return v.error?.message||v.result})
console.log(actual)
;['0x','Ineligible recipient','Invalid or reused ID','0x','Capacity exceeded or zero','Check evidence'].forEach((s,j)=>assert(s==='0x'?actual[j]===s:actual[j].includes(s)))
