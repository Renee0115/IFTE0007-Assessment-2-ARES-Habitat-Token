const assert = require('node:assert/strict')
const e = require(process.env.AHT_ETHERS || 'ethers')
const abi = new e.Interface(require('./abi.json'))
const input = require('../evidence/extension/conflict.json')
const {r,log} = require('../evidence/candidate.json')
const events = require('../evidence/events.json').result
const block = Number(log[1].response.result.number)
const changes = events.filter(x=>x.address.toLowerCase()===r.contract &&
  Number(x.blockNumber)<=block && x.topics[0]===abi.getEvent('Eligibility').topicHash)
  .sort((a,b)=>Number(a.blockNumber)-Number(b.blockNumber)||Number(a.logIndex)-Number(b.logIndex))
function lookup(wallet) {
  const x=changes.filter(x=>abi.parseLog(x).args[0].toLowerCase()===wallet.toLowerCase()).at(-1)
  assert.ok(x)
  return {wallet, eligible:abi.parseLog(x).args[1], block:Number(x.blockNumber), tx:x.transactionHash}
}
console.log(JSON.stringify({source:'Saved Sepolia logs only',block,input,
 application:lookup(r.recipient),roster:lookup(input.revisedRoster.wallet)},null,2))
