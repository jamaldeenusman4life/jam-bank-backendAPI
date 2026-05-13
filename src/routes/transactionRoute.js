import express from "express";
import {
  initiateTransfer,
  getTransactionHistory,
  getTransactionStatus,
} from "../controllers/transactionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/transfer", protect, initiateTransfer);
router.get("/history", protect, getTransactionHistory);
router.get("/status/:reference", protect, getTransactionStatus);

export default router;
