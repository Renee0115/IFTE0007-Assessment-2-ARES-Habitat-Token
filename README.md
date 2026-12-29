# ARES Habitat Token (AHT)

IFTE0007 Assessment 2 | Ethereum Sepolia (11155111) | Simulated accommodation

One whole AHT can be redeemed for one standard room-night, subject to availability. The operator models 85 rooms over 365 days. The annual ceiling is 31,025 room-nights. No real accommodation, cash or investment return is supplied.

[Verified contract](https://sepolia.etherscan.io/address/0xFA8Df26e3D515a9170F6602648B70Db1751F1d1B#code) · [Evidence index](evidence/INDEX.md) · [Agent mandate](agent/AGENT_INSTRUCTIONS.md) · [Technical notes](NOTES.md)

## Reproduce the results

From the repository root with Node.js 24 and npm, install dependencies once. Subsequent replay needs no wallet, RPC or AI credentials.

~~~sh
npm install --ignore-scripts
npm test
~~~

The four scripts in package.json replay saved inputs and compare decisions, events and balances. To independently run the 33 local contract checks, install Foundry with anvil on PATH and run npm run local. This starts a temporary loopback chain. No real account is required. See [local results](evidence/local.txt).

## Deployment and controls

For a separate test deployment, use contracts/AresHabitatToken.sol in Remix with Solidity 0.8.39, optimizer 200 runs, Paris EVM and Via IR off. OpenZeppelin Contracts 5.0.2 supplies ERC-20. Use a distinct reviewer address as constructor argument and zero value. The deployer is the issuer. The verified compiler input includes all dependency sources.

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

## Walkthrough

Recording pending. Add the accessible video link here before freezing the submission commit.
