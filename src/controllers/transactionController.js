import mongoose from "mongoose";
import Transaction from "../models/transactionModel.js";
import Account from "../models/accountModel.js";
import * as nibssService from "../services/nibssService.js";

const isValidTransferRequest = ({ fromAccount, toAccount, amount, bank }) => {
  if (!fromAccount || !toAccount || !bank) {
    return "fromAccount, toAccount, and bank are required";
  }

  if (fromAccount === toAccount) {
    return "Sender and recipient accounts must be different";
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return "Amount must be a positive number";
  }

  return null;
};

export const initiateTransfer = async (req, res) => {
  const { fromAccount, toAccount, amount, bank, narration } = req.body || {};
  const numericAmount = Number(amount);

  const validationError = isValidTransferRequest({
    fromAccount,
    toAccount,
    amount: numericAmount,
    bank,
  });
  if (validationError) {
    return res.status(400).json({ status: "error", message: validationError });
  }

  try {
    const sender = await Account.findOne({
      accountNumber: fromAccount,
      customerId: req.user.id,
    });

    if (!sender) {
      return res
        .status(404)
        .json({ status: "error", message: "Sender account not found" });
    }

    if (sender.balance < numericAmount) {
      return res
        .status(400)
        .json({ status: "error", message: "Insufficient funds" });
    }

    const reference =
      "BANK-" + Math.random().toString(36).toUpperCase().slice(2, 12);
    let recipientName = "Unknown";
    let category = "inter-bank";

    if (bank === "My Bank") {
      const receiver = await Account.findOne({ accountNumber: toAccount });
      if (!receiver) {
        return res
          .status(404)
          .json({ status: "error", message: "Recipient account not found" });
      }

      recipientName = receiver.accountName;
      sender.balance -= numericAmount;
      receiver.balance += numericAmount;

      await sender.save();
      try {
        await receiver.save();
      } catch (saveError) {
        sender.balance += numericAmount;
        await sender.save();
        throw saveError;
      }

      category = "intra-bank";
    } else {
      const enquiry = await nibssService.nameEnquiry(toAccount);
      recipientName = enquiry.accountName || recipientName;

      const result = await nibssService.processInterBankTransfer({
        fromAccount,
        toAccount,
        amount: numericAmount,
        bank,
        reference,
      });

      if (result.status !== "completed") {
        return res.status(502).json({
          status: "error",
          message: "External transfer service failed",
        });
      }

      sender.balance -= numericAmount;
      await sender.save();
    }

    const transaction = await Transaction.create({
      senderId: req.user.id,
      senderAccount: fromAccount,
      recipientAccount: toAccount,
      recipientName,
      recipientBank: bank,
      amount: numericAmount,
      type: "transfer",
      category,
      reference,
      narration,
    });

    res.json({
      status: "success",
      message: "Transfer completed",
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const getTransactionHistory = async (req, res) => {
  try {
    const account = await Account.findOne({ customerId: req.user.id });
    const accountNumber = account?.accountNumber;

    const query = {
      $or: [{ senderId: req.user.id }],
    };

    if (accountNumber) {
      query.$or.push({ recipientAccount: accountNumber });
    }

    const transactions = await Transaction.find(query).sort({ createdAt: -1 });
    res.json({ status: "success", data: transactions });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const getTransactionStatus = async (req, res) => {
  const { reference } = req.params;

  try {
    const transaction = await Transaction.findOne({ reference });
    if (!transaction) {
      return res
        .status(404)
        .json({ status: "error", message: "Transaction not found" });
    }

    const account = await Account.findOne({ customerId: req.user.id });
    const accountNumber = account?.accountNumber;
    const isOwner =
      transaction.senderId.toString() === req.user.id.toString() ||
      transaction.recipientAccount === accountNumber;

    if (!isOwner) {
      return res
        .status(403)
        .json({ status: "error", message: "Access denied" });
    }

    res.json({
      status: "success",
      data: {
        reference: transaction.reference,
        status: transaction.status,
        type: transaction.type,
        category: transaction.category,
        amount: transaction.amount,
        senderAccount: transaction.senderAccount,
        recipientAccount: transaction.recipientAccount,
        recipientName: transaction.recipientName,
        recipientBank: transaction.recipientBank,
        narration: transaction.narration,
        createdAt: transaction.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};
