// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title FinanceRegistry — реестр финансовых операций без персональных данных
contract FinanceRegistry {
    struct FinancialRecord {
        string operationId;
        string userId;
        uint256 amount;
        string operationType;
        string operationHash;
        uint256 timestamp;
    }

    mapping(uint256 => FinancialRecord) private records;
    uint256 public recordsCount;

    event RecordAdded(
        uint256 indexed index,
        string operationId,
        string userId,
        string operationHash
    );

    function addRecord(
        string calldata operationId,
        string calldata userId,
        uint256 amount,
        string calldata operationType,
        string calldata operationHash,
        uint256 timestamp
    ) external returns (uint256 index) {
        index = recordsCount;
        records[index] = FinancialRecord({
            operationId: operationId,
            userId: userId,
            amount: amount,
            operationType: operationType,
            operationHash: operationHash,
            timestamp: timestamp
        });
        recordsCount++;
        emit RecordAdded(index, operationId, userId, operationHash);
    }

    function getRecord(uint256 index)
        external
        view
        returns (
            string memory operationId,
            string memory userId,
            uint256 amount,
            string memory operationType,
            string memory operationHash,
            uint256 timestamp
        )
    {
        require(index < recordsCount, "Record not found");
        FinancialRecord storage r = records[index];
        return (
            r.operationId,
            r.userId,
            r.amount,
            r.operationType,
            r.operationHash,
            r.timestamp
        );
    }

    function getRecordsCount() external view returns (uint256) {
        return recordsCount;
    }
}
