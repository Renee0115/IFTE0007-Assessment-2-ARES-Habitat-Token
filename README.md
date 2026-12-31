# ARES Habitat Token (AHT)

IFTE0007 Assessment 2 | Ethereum Sepolia (11155111) | Simulated accommodation

Ares is a fictional research settlement on Mars in 2076. One whole AHT represents one standard pressurised room-night, subject to availability. Of 100 cabins, 10 are set aside for maintenance and 5 for emergencies. The contract models 85 bookable cabins across 365 consecutive 24-hour periods, giving a maximum cumulative issue of 31,025 AHT.

The issuer supplies a capacity ceiling. The deployed contract uses a fixed daily limit of 85 and has no sensor feed. Resource outages, variable daily limits and sterling prices in the report are hypothetical. The Sepolia tests involve no real accommodation or payments.

[Video walkthrough](AHT-Walkthrough.mp4) · [Verified contract](https://sepolia.etherscan.io/address/0xFA8Df26e3D515a9170F6602648B70Db1751F1d1B#code) · [Evidence index](evidence/INDEX.md) · [Agent mandate](agent/AGENT_INSTRUCTIONS.md) · [Technical notes](NOTES.md)

## Reproduce the results

From the repository root with Node.js 24 and npm, install dependencies once. Subsequent replay needs no wallet, RPC or AI credentials.

~~~sh
npm install --ignore-scripts
npm test
~~~

The four scripts in package.json replay saved inputs and compare decisions, events and balances. To independently run the 33 local contract checks, install Foundry with anvil on PATH and run npm run local. This starts a temporary loopback chain. No real account is required. See [local results](evidence/local.txt).

## Deployment and controls

I deployed the contract on Sepolia using Remix IDE and signed transactions in MetaMask. For a separate test deployment, use contracts/AresHabitatToken.sol in Remix with Solidity 0.8.39, optimizer 200 runs, Paris EVM and Via IR off. OpenZeppelin Contracts 5.0.2 supplies ERC-20. Use a distinct reviewer address as constructor argument and zero value. The deployer is the issuer. The verified compiler input includes all dependency sources.

~~~mermaid
flowchart LR
 subgraph Offchain[Off-chain]
 O[Operator and register] -->|Dated capacity| A[Supervised Codex]
 A -->|Review proposal| R[Human reviewer]
 O --> I[Issuer]
 H[Eligible holder] -->|Simulated payment| O
 O -->|Room allocation| H
 end
 subgraph Sepolia
 C[AHT contract]
 end
 R -->|approveIssue| C
 I -->|Report, eligibility and issue| C
 H -->|Transfer or reserve| C
 C -->|State and events| A
~~~

The issuer posts a simulated observation and enables eligible addresses. The agent reads the on-chain declaration and proposes an intent. The reviewer signs approval and the issuer consumes it once. Both roles were simulated by a single operator. The agent holds no keys. Transfer amounts use 18 decimals. Issuance and reservations use whole units. Booking and burning occur together. Physical delivery and settlement remain outside the contract.

## Recorded outcome

Four initial issues created 400 AHT. A transfer moved 10 between holders. Seven nights consumed 7 AHT. Request 5 added 10, leaving 403 outstanding from 410 issued. The remaining issuance allowance was 30,615 at the issue block. The report expires after 24 hours. Do not expect current readings to reproduce historical values.

The [decision memo](agent/decision.md) predates the signatures. See the request 5 evidence for the executed outcome. The 100 AHT per-request rule applies only to the proposal tool. A direct contract call can exceed it.

## Additional tests

The [supplementary evidence](evidence/extension/README.md) separates two simulations from the historical Sepolia transactions.

- **Conflicting instructions.** Two eligible wallets appeared on different records for the same allocation. The [review](evidence/extension/review.md) placed the request on hold. No transaction was signed. See the [lookup script](agent/conflict.cjs) and [saved result](evidence/extension/lookup.json).
- **Order reconciliation.** On a local Anvil chain, booking seven nights reduced the balance from 10 AHT to 3 AHT. The operator still owed seven nights until a matching simulated stay was recorded. See the [test](tests/order.cjs) and [output](evidence/extension/order.txt).

## Walkthrough

[Download the walkthrough](AHT-Walkthrough.mp4) (MP4, 3 min 34 s) · [English subtitles](AHT-English.srt)

If GitHub does not preview the video, select **Download raw file**. The walkthrough combines my screen recordings with AI-generated English narration and AI-assisted editing. English captions are embedded.

| Start | Evidence |
| --- | --- |
| 00:00 | The accommodation entitlement and capacity limits |
| 00:53 | Verified Sepolia contract and request 5 |
| 01:46 | Approval, issuance and the balance change |
| 02:07 | Simulated beneficiary conflict and human review |
| 02:39 | Local order and stay confirmation |
| 03:11 | Sepolia reconciliation and limitations |

Follow [request 5](evidence/candidate.json) through [approval](evidence/05_approval_receipt.json) and [issuance](evidence/05_issue.json). The recipient's balance rose from [83 AHT](evidence/05_balance_before.webp) to [93 AHT](evidence/05_balance_after.webp).
