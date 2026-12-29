# ARES Habitat | supervised issuance review

Technical evidence for IFTE0007. Simulated accommodation only. Sepolia 11155111.
[Verified AHT](https://sepolia.etherscan.io/address/0xfa8df26e3d515a9170f6602648b70db1751f1d1b#code)

## Repeat the checks

Use Node 24 and npm from this directory. Run npm install --ignore-scripts, npm run replay and npm test. After dependency installation replay uses local JSON only. No account, model subscription or key is needed. Test output prints approval and issuance transaction hashes. The tests check stored evidence for consistency, not independent chain authenticity.

Optional live tool: node agent/review.cjs capture uses curl and a public Sepolia archive RPC. It queries the pre-approval block and current state into scratch. Current results can change or expire. node agent/review.cjs receipts refreshes the stored list of transaction receipts and historical post-state in scratch. Neither command signs. Keep the original evidence unchanged. Use the supplied inputs only. Missing data, malformed addresses or an unavailable RPC require a stop.

## Evidence map

- contracts contains the source from the Remix compiler input. evidence/AHT_Verification.json includes all imports and settings (Solidity 0.8.39, Paris, optimizer 200, OpenZeppelin 5.0.2 MIT). agent/abi.json comes from that build.
- events.json records eth_getLogs from deployment block 12431258 through the collection head for AHT. receipts.json includes deployment and 20 subsequent transactions. For request 4 the outer transaction destination differs from AHT. Verify the log emitter and signer plus event fields and state. This does not attest the routing contract.
- historical.json and after.json bracket request 4. Each includes the input r, JSON-RPC requests, responses and gate result. after.json checks that the consumed ID cannot be reused. See agent/decision.md for provenance.
- candidate.json and denied.json are independent alternatives at the same block. Both are unsigned. AHT_Sepolia_Tests.json contains simulated reverts and a control, not mined failures.

 Exclude private keys and credentials.

## Request 5 update | 29 December 2026

Run node agent/check5.cjs offline after installing dependencies. Preflight at block 0xbdc5de preceded human approval (12436965) and issuance (12436984). See preflight5-0xbdc5de.json, 05_approval_receipt.json and 05_issue.json. These supplement the earlier receipts and decision memo. The reviewer authorised 10 AHT to holder 1 under report 1. The issuer consumed ID 5. At blocks 12436983 and 12436984 the holder balance changed from 83 to 93, supply 393 to 403, cumulative issuance 400 to 410, redeemed stayed 7, and remaining capacity fell from 30625 to 30615. The issued event and zero-address Transfer corroborate the change.

Screenshots prefixed 05 show the approval form, reviewer request, duplicate ID estimate, issue form, issuer request and holder balances. Wallet prompts show requests only. The duplicate estimate is not a mined failure. The receipts establish execution. Two accounts were used under one operator. Inventory is simulated. The agent never signed. Optional Windows capture5.cjs refreshes the issue snapshot in a working copy only.

## Case B | 29 December 2026, 13:59:12 UTC

Run npm test after installation. The last two tests replay evidence/caseB.json and evidence/comparison.json. The first preserves read requests, results and decisions at Sepolia block 12437002. The second records independent eth_call comparisons from the reviewer address. No signature, payment, approval or issuance occurred. Request 6 is an unused test fixture. Inputs are alternatives, not successive actions.

I chose holder 1 as the control and varied one request field at a time. I recommend rejecting the removed recipient despite sufficient headroom. The tool returned no proposal. I also tested the previously spent ID 5, 101 AHT, 30616 AHT against 30615 available, report 2 instead of 1, and incorrect target, method and chain. All eight failed the local gate. Only the 10 AHT control advanced to human review. A ninth rejection used a synthetic timestamp one second past expiry. It is not a historical block observation.

The separate contract diagnostic reproduced rejection of the recipient, ID, backing excess and wrong report. Both 10 and 101 passed contract simulation. The 100 AHT policy limits only software proposals. A reviewer using another interface could authorise more within backing limits. Enforcing this mandate across all clients would require an on-chain restriction. Treat historical evidence as illustrative, never as current authorisation.

Optional Windows commands node agent/caseB.cjs --live and node agent/comparison.cjs --live write to scratch. The former samples a new block and asserts original scenario assumptions that can expire. The latter rechecks the frozen block. Use offline replay for grading.

