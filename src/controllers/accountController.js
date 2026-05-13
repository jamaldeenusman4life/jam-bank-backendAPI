import Account from "../models/accountModel.js";
import * as nibssService from "../services/nibssService.js";

export const getAccounts = async (req, res) => {
  try {
    const accounts = await Account.find({ customerId: req.user.id });
    res.json({ status: "success", data: accounts });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const getAccountBalance = async (req, res) => {
  try {
    const account = await Account.findOne({ customerId: req.user.id });
    if (!account) {
      return res
        .status(404)
        .json({ status: "error", message: "Account not found" });
    }

    res.json({
      status: "success",
      data: { accountNumber: account.accountNumber, balance: account.balance },
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const performNameEnquiry = async (req, res) => {
  const { accountNumber } = req.params;
  try {
    const internalAccount = await Account.findOne({ accountNumber });
    if (internalAccount) {
      return res.json({
        status: "success",
        data: { accountName: internalAccount.accountName, bank: "My Bank" },
      });
    }

    const externalData = await nibssService.nameEnquiry(accountNumber);
    res.json({ status: "success", data: externalData });
  } catch (error) {
    res
      .status(500)
      .json({ status: "error", message: "Account enquiry failed" });
  }
};
