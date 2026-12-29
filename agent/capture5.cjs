const e=require(process.env.AHT_ETHERS||'ethers'),i=new e.Interface(require('./abi.json')),cp=require('child_process'),fs=require('fs'),x=require('../evidence/candidate.json'),to=x.r.contract,log=[]
function rpc(q){let req=q.map(([method,...params],id)=>({id,method,params,jsonrpc:'2.0'})),res=JSON.parse(cp.execFileSync('curl.exe',['--ssl-revoke-best-effort','-fsS','--max-time','20','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(req)}));log.push({req,res});return req.map(v=>res.find(y=>v.id===y.id).result)}
let [l]=rpc([['eth_getLogs',{address:to,fromBlock:e.toQuantity(12436965),toBlock:'latest',topics:i.encodeFilterTopics('Issued',[5])}]])
let b=l[0].blockNumber
let q=[['balanceOf',[x.r.recipient]],['totalSupply'],['issued'],['redeemed'],['mintable'],['intents',[5]]]
rpc([['eth_getTransactionReceipt',l[0].transactionHash],...[e.toQuantity(Number(b)-1),b].flatMap(block=>q.map(([f,args])=>['eth_call',{to,data:i.encodeFunctionData(f,args||[])},block]))])
fs.writeFileSync('evidence/05_issue.json',JSON.stringify(log,null,2))
