# Codex review | 29 December 2026

I selected fixed-block eth_call reads to compare two hypothetical requests against identical evidence. The deterministic tool checked report 1, observed 28 December at 19:11:24 UTC. At 01:04:48 UTC the simulated ceiling was 31,025 room-nights, 400 issued, 7 redeemed, 393 outstanding and 30,625 mintable. The report is an issuer assertion. No independent inventory or cash evidence was supplied.

Candidate: recommend human review of ID 5 for 10 AHT to holder 1, report 1, as a test only. The recipient held 83 AHT, was eligible and the request fit headroom. Check the exact address in candidate.json before acting. Hold pending human confirmation of purpose and quantity. No approval or issuance is claimed.

Denied: reject the same quantity for the removed address in denied.json. Eligibility was false. No calldata was produced. This alternative never reached a wallet.

Historical reconstruction: I selected ID 4 because the first request changed recipient during preparation. A re-created proposal at block 0xbdb365 matches the subsequent IssueApproved event. The balance rose from 0 to 100 and issued rose from 300 to 400. The approval was spent. This replay was created after execution and cannot prove the local gate ran before the historical signatures.

Judgment involved choosing evidence, spotting address changes and deciding when to escalate. Arithmetic, timing, eligibility and replay checks remain deterministic. Offline replay reproduces the rules and recorded outputs, not the language model.
