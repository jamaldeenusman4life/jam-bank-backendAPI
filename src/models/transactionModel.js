import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    senderAccount: { type: String, required: true },
    recipientAccount: { type: String, required: true },
    recipientName: { type: String },
    recipientBank: { type: String, default: "My Bank" },
    amount: { type: Number, required: true },
    type: {
      type: String,
      enum: ["transfer", "deposit", "withdrawal"],
      required: true,
    },
    category: {
      type: String,
      enum: ["intra-bank", "inter-bank"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
    reference: { type: String, unique: true, required: true },
    narration: { type: String },
  },
  { timestamps: true },
);

export default mongoose.model("Transaction", transactionSchema);
