import express from "express";
import {
  getAccounts,
  getAccountBalance,
  performNameEnquiry,
} from "../controllers/accountController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAccounts);
router.get("/balance", protect, getAccountBalance);
router.get("/enquiry/:accountNumber", protect, performNameEnquiry);

export default router;
