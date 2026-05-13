import Customer from "../models/customerModel.js";
import Account from "../models/accountModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as nibssService from "../services/nibssService.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const isValidEmail = (email) => {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const generateAccountNumber = async () => {
  let accountNumber;
  let attempts = 0;

  while (attempts < 5) {
    accountNumber = "00" + Math.floor(10000000 + Math.random() * 90000000);
    const existingAccount = await Account.findOne({ accountNumber });
    if (!existingAccount) {
      return accountNumber;
    }
    attempts += 1;
  }

  throw new Error(
    "Unable to generate a unique account number, please try again",
  );
};

export const register = async (req, res) => {
  const { firstName, lastName, email, password, bvn, nin } = req.body || {};

  try {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        status: "error",
        message: "First name, last name, email, and password are required",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        status: "error",
        message: "A valid email address is required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: "error",
        message: "Password must be at least 8 characters",
      });
    }

    if (!bvn && !nin) {
      return res.status(400).json({
        status: "error",
        message: "Either BVN or NIN must be provided",
      });
    }

    if (bvn && !/^\d{11}$/.test(bvn)) {
      return res.status(400).json({
        status: "error",
        message: "BVN must be 11 digits",
      });
    }

    if (nin && !/^\d{11,13}$/.test(nin)) {
      return res.status(400).json({
        status: "error",
        message: "NIN must be 11 to 13 digits",
      });
    }

    const existingCustomer = await Customer.findOne({
      $or: [{ email }, ...(bvn ? [{ bvn }] : []), ...(nin ? [{ nin }] : [])],
    });

    if (existingCustomer) {
      return res.status(400).json({
        status: "error",
        message:
          "A customer with the provided email, BVN, or NIN already exists",
      });
    }

    const isKycValid = await nibssService.validateKyc(bvn, nin);
    if (!isKycValid) {
      return res
        .status(400)
        .json({ status: "error", message: "BVN or NIN verification failed" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      bvn: bvn || undefined,
      nin: nin || undefined,
      isVerified: true,
      onboardingStatus: "completed",
    });

    const accountNumber = await generateAccountNumber();
    await Account.create({
      customerId: customer._id,
      accountNumber,
      accountName: `${firstName} ${lastName}`,
      balance: 15000,
    });

    res.status(201).json({
      status: "success",
      message: "Registration successful",
      token: generateToken(customer._id),
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      status: "error",
      message: "Email and password are required",
    });
  }

  try {
    const customer = await Customer.findOne({ email });
    if (customer && (await bcrypt.compare(password, customer.password))) {
      res.json({
        status: "success",
        token: generateToken(customer._id),
        user: { id: customer._id, name: customer.firstName },
      });
    } else {
      res.status(401).json({ status: "error", message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
};
