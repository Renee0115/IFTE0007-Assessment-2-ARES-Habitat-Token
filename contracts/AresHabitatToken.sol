// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {ERC20} from "@openzeppelin/contracts@5.0.2/token/ERC20/ERC20.sol";

/// @notice IFTE0007 prototype, for simulated accommodation and test networks only.
/// 1 AHT buys a booking for one standard unit for one 24-hour service day.
/// The operator assigns physical rooms and handles payment off chain.
contract AresHabitatToken is ERC20 {
    uint256 public constant UNIT = 1 ether; // 10^18 ERC-20 units. No ETH is payable.
    uint256 public constant DAYS = 365;
    uint256 public constant ROOMS = 85; // 100 less 10 maintenance and 5 emergency units
    uint256 public constant MAX_ISSUE = ROOMS * DAYS;
    address public immutable issuer;
    address public immutable reviewer;
    uint256 public immutable start;
    uint256 public immutable end;

    mapping(address => bool) public eligible;
    uint256 public reportNumber;
    uint256 public observedAt;
    uint256 public capacity; // attested ceiling on cumulative issuance, in whole AHT
    uint256 public issued;
    uint256 public redeemed;
    mapping(uint256 => uint256) public booked; // 1-based service day -> units reserved
    struct Intent {
        address recipient;
        uint256 amount;
        uint256 report;
        bool spent;
    }
    mapping(uint256 => Intent) public intents;

    event Eligibility(address indexed account, bool allowed);
    event CapacityReported(uint256 indexed number, uint256 timestamp, uint256 ceiling);
    event IssueApproved(uint256 indexed id, address indexed recipient, uint256 amount, uint256 report);
    event Issued(uint256 indexed id, address indexed recipient, uint256 amount);
    event Reserved(address indexed holder, uint256 firstDay, uint256 nights);

    modifier onlyIssuer() {
        require(msg.sender == issuer, "Issuer only");
        _;
    }

    constructor(address humanReviewer) ERC20("ARES Habitat Token", "AHT") {
        require(humanReviewer != address(0) && humanReviewer != msg.sender, "Separate reviewer required");
        issuer = msg.sender;
        reviewer = humanReviewer;
        // Relative dates keep the fictional 2076 series testable today.
        start = block.timestamp + 7 days;
        end = start + DAYS * 1 days;
    }

    function chainTime() external view returns (uint256) { return block.timestamp; }

    function setEligible(address account, bool allowed) external onlyIssuer {
        require(account != address(0) && account != address(this), "Invalid account");
        eligible[account] = allowed;
        emit Eligibility(account, allowed);
    }

    // Supply a dated, simulated operator statement. Retain the source evidence off chain.
    // A lower ceiling can halt issuance. It cannot undo prior sales.
    function publishReport(uint256 timestamp, uint256 ceiling) external onlyIssuer {
        require(timestamp > observedAt && timestamp <= block.timestamp, "Invalid report time");
        require(block.timestamp - timestamp <= 1 days, "Stale report");
        require(ceiling <= MAX_ISSUE, "Above annual cap");
        observedAt = timestamp;
        capacity = ceiling;
        emit CapacityReported(++reportNumber, timestamp, ceiling);
    }

    function reportFresh() public view returns (bool) {
        return reportNumber != 0 && block.timestamp <= observedAt + 1 days;
    }

    // No reissuance of burnt credits. Remove expired, unused slots as well.
    function mintable() public view returns (uint256) {
        if (!reportFresh() || block.timestamp >= end || capacity <= issued) return 0;
        uint256 closed = block.timestamp < start ? 0 : 1 + (block.timestamp - start) / 1 days;
        uint256 ceiling = MAX_ISSUE;
        for (uint256 d = 1; d <= closed; ++d) ceiling -= ROOMS - booked[d];
        if (capacity < ceiling) ceiling = capacity;
        return ceiling > issued ? ceiling - issued : 0;
    }

    // Human reviews the exact request and evidence version on this contract.
    // An agent has no on-chain role and no signing key.
    function approveIssue(uint256 id, address recipient, uint256 amount, uint256 report) external {
        require(msg.sender == reviewer, "Reviewer only");
        require(id != 0 && intents[id].recipient == address(0), "Invalid or reused ID");
        require(report == reportNumber && reportFresh(), "Check evidence");
        require(eligible[recipient], "Ineligible recipient");
        require(amount > 0 && amount <= mintable(), "Capacity exceeded or zero");
        intents[id] = Intent(recipient, amount, report, false);
        emit IssueApproved(id, recipient, amount, report);
    }

    // The issuer cannot change the approved recipient or amount.
    function issue(uint256 id) external onlyIssuer {
        Intent storage p = intents[id];
        require(p.recipient != address(0) && !p.spent, "Missing or spent approval");
        require(p.report == reportNumber && reportFresh(), "Check evidence");
        require(p.amount <= mintable(), "Insufficient capacity");
        p.spent = true;
        issued += p.amount;
        _mint(p.recipient, p.amount * UNIT);
        emit Issued(id, p.recipient, p.amount);
    }

    // Convenience for Remix. Standard transfer / transferFrom use raw base units.
    function transferWhole(address recipient, uint256 amount) external returns (bool) {
        return transfer(recipient, amount * UNIT);
    }

    // Each call books one unit per day. Different nights may use different rooms.
    // The booking and burn are atomic. Actual accommodation is an off-chain duty.
    function reserve(uint256 firstDay, uint256 nights) external {
        require(firstDay >= 1 && firstDay <= DAYS && nights > 0 && nights <= 31, "Invalid stay");
        require(firstDay + nights - 1 <= DAYS, "Outside service year");
        require(block.timestamp < start + (firstDay - 1) * 1 days, "Day already started");
        require(reportFresh() && capacity >= issued, "Operations on hold");
        for (uint256 d = firstDay; d < firstDay + nights; ++d) {
            require(booked[d] < ROOMS, "Day full");
            ++booked[d];
        }
        redeemed += nights;
        _burn(msg.sender, nights * UNIT);
        emit Reserved(msg.sender, firstDay, nights);
    }

    // Enforce eligibility on inherited ERC-20 paths, including transferFrom.
    function _update(address from, address to, uint256 value) internal override {
        require(block.timestamp < end, "Series expired");
        require(from == address(0) || eligible[from], "Ineligible sender");
        require(to == address(0) || eligible[to], "Ineligible recipient");
        super._update(from, to, value);
    }
}
