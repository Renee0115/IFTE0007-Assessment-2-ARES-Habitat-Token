# Evidence guide

## Case A | Request 5

[Preflight](preflight5-0xbdc5de.json) → [Approval form](05_preapproval.webp) → [Reviewer prompt](05_wallet_request.webp) → [Approval receipt](05_approval_receipt.json) → [Issue form](05_before_issue.webp) → [Issuer prompt](05_issuer_request.webp) → [Issue receipt and state](05_issue.json).

Holder 1 moved from [83 AHT](05_balance_before.webp) to [93 AHT](05_balance_after.webp). The [duplicate request](05_duplicate_estimate.webp) failed estimation. Wallet prompts alone do not prove execution.

## Case B | Controls

[Gate replay](caseB.json) · [Independent contract simulations](comparison.json) · [Earlier reverts](AHT_Sepolia_Tests.json) · [Local tests](local.txt). The stale timestamp is synthetic. No rejection was broadcast.

## Sepolia transactions

[Source verification](verified.webp) · [Initial state](AHT_Sepolia_Deployment.json) · [First 21 receipts](receipts.json). The final two receipts are linked in Case A. Amounts below are AHT, except for room-nights in Reserved.

| Block | AHT events in log order | Receipt |
|---|---|---|
| 12431258 | Deployment | [View](https://sepolia.etherscan.io/tx/0x0e99cf15b93b0fe64ad294acf19ae60ea40ca6b12c9c0881934f3e6103289c4c) |
| 12431908 | CapacityReported 1, 1798485084, 31025 | [View](https://sepolia.etherscan.io/tx/0xd9e7dff23c3b870209e1debf6226c97c5ea061bbb8de72b4861b3df92e3594ad) |
| 12431935 | Eligibility 0xa25c...E235, true | [View](https://sepolia.etherscan.io/tx/0xa4c7df2859fe2ccd7c22c0fe5c1bd00cd31618004b917966cd27db8f11a3fbcb) |
| 12431946 | Eligibility 0x6fec...9768, true | [View](https://sepolia.etherscan.io/tx/0x2a677a4a8a2daf63a6add58aa6b335b5c96e753836402639216d2390986e3417) |
| 12431980 | Eligibility 0x55fb...aFA1, true | [View](https://sepolia.etherscan.io/tx/0x5871e5363994d2e44facf39ed2d55fdc1e27cd577391989102855b92f5573142) |
| 12431992 | Eligibility 0xC1b1...154a, true | [View](https://sepolia.etherscan.io/tx/0x2c7a105b6f21bf984d81171de8beab26145ff98129a48dc7fcb361edc64864fb) |
| 12431994 | Eligibility 0x68E2...4691, true | [View](https://sepolia.etherscan.io/tx/0x9848501c7c8e999682cb57b69a92cdbf06a1ba187deb3c931d0bec0124938ce1) |
| 12431999 | Eligibility 0x68E2...4691, true | [View](https://sepolia.etherscan.io/tx/0xb3a0df64a36fce7da60b7d58a52e92fdb88e3e3a80e1a462fb06deeed2cc6a31) |
| 12432081 | Eligibility 0x8335...Ec23, true | [View](https://sepolia.etherscan.io/tx/0x0ee243773e0477f231bf29fd8b1da23a051be30efd7b15ee9bf378e145e22a3e) |
| 12432090 | Eligibility 0xa25c...E235, false | [View](https://sepolia.etherscan.io/tx/0xc1b87cdeeb6be60bdded933a3c797291b7a8d223b6b39621e0ba4673dc7bbc9e) |
| 12432094 | Eligibility 0x6fec...9768, false | [View](https://sepolia.etherscan.io/tx/0xd6ec2318019c11d4de3edcbcc5c76719d3fdd5a12b4c4b16fbe90e18c7310db2) |
| 12432118 | IssueApproved 1, 0x55fb...aFA1, 100, 1 | [View](https://sepolia.etherscan.io/tx/0x8be12cb20d90ce82a983d021ae999c72e69957c8831cdf19e9cd93f3a4c5a0e6) |
| 12432136 | Transfer 0x0000...0000, 0x55fb...aFA1, 100.0 / Issued 1, 0x55fb...aFA1, 100 | [View](https://sepolia.etherscan.io/tx/0xa2bc472b7bf18b361136f1b4998cb906c82191da489795b87393e1dcdb8fd810) |
| 12432206 | IssueApproved 2, 0xC1b1...154a, 100, 1 | [View](https://sepolia.etherscan.io/tx/0x93058b0f7b9e9cd0ab5b088f09de38367cffd3f86704b9be340fa626c4b210a1) |
| 12432211 | Transfer 0x0000...0000, 0xC1b1...154a, 100.0 / Issued 2, 0xC1b1...154a, 100 | [View](https://sepolia.etherscan.io/tx/0xd364bf5506fb61b3669408c0fb2abc3a0620ca37e5546b54a42220ce100fed09) |
| 12432220 | IssueApproved 3, 0x68E2...4691, 100, 1 | [View](https://sepolia.etherscan.io/tx/0x8feb6526f4d6d15e402135c999c4e2af1deb56fc36dd646d912c883da23a4c9d) |
| 12432223 | Transfer 0x0000...0000, 0x68E2...4691, 100.0 / Issued 3, 0x68E2...4691, 100 | [View](https://sepolia.etherscan.io/tx/0x2a356aa049f8beb2acb2f888aa965dc9829c49e4edac67ffcf1d9a5c4c9ec195) |
| 12432230 | IssueApproved 4, 0x8335...Ec23, 100, 1 | [View](https://sepolia.etherscan.io/tx/0xdb05f2a75ab2bf40872936fc462760372ae3510a84e4007a8be4e92aa31b629f) |
| 12432231 | Transfer 0x0000...0000, 0x8335...Ec23, 100.0 / Issued 4, 0x8335...Ec23, 100 | [View](https://sepolia.etherscan.io/tx/0xa8b908879aac8cb70466b8e554a26a1a1e008b8f89bfe038db6570f5b57945b2) |
| 12432275 | Transfer 0x55fb...aFA1, 0xC1b1...154a, 10.0 | [View](https://sepolia.etherscan.io/tx/0x674108888464da13a0868d682ad1213b115cdd1d46b6e10027a90b6e05d464d4) |
| 12432305 | Transfer 0x55fb...aFA1, 0x0000...0000, 7.0 / Reserved 0x55fb...aFA1, 1, 7 | [View](https://sepolia.etherscan.io/tx/0xd689b6e001b6f9483e0da9a3f3b1c0357e4773c3fa28276931e1da63acfb791c) |
| 12436965 | IssueApproved 5, 0x55fb...aFA1, 10, 1 | [View](https://sepolia.etherscan.io/tx/0xe2b83518b97208be2078ae6b446d8235b5f097dc13a5dd0b172ed6ddaa0c9598) |
| 12436984 | Transfer 0x0000...0000, 0x55fb...aFA1, 10.0 / Issued 5, 0x55fb...aFA1, 10 | [View](https://sepolia.etherscan.io/tx/0xa40d9c4549c43dd6806d2b3276bb1e7698dfad6fd412a5f21b57b88365bc0307) |