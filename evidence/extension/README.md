# Supplementary tests

Run from the original project root after following the main README installation steps. These additions use the same dependencies. No live Sepolia transaction is needed.

## C. Conflicting beneficiary

Run `node agent/review.cjs` for the historical baseline and `node agent/conflict.cjs` for the two recorded eligibility histories. Compare baseline.txt and lookup.json. The synthetic message is in conflict.json. Read review.md for the supervised decision. The lookup checks archived data only. A human should resolve the mismatch before a fresh application. The existing on-chain gate has no roster input.

## D. Order reconciliation

Run `node tests/order.cjs` with Anvil available on PATH. Compare order.txt by stages and amounts, as local transaction hashes may change. This launches an isolated ephemeral chain on localhost port 19879, chain ID 31337. All signers are simulated. Order D-LOCAL-01 is unrelated to historical Sepolia request 5. Payment and stay are synthetic test inputs. The Solidity approval, mint, booking and burn execute locally. The test compares the simulated stay with the Reserved event and rejects a six-night mismatch and duplicate confirmation. The confirmation map is in memory and does not provide durable recovery or independent proof of attendance.
