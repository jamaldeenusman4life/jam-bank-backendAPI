import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    accountNumber: { type: String, required: true, unique: true },
    accountName: { type: String, required: true },
    accountType: {
      type: String,
      enum: ["savings", "current"],
      default: "savings",
    },
    balance: { type: Number, default: 15000 },
    currency: { type: String, default: "NGN" },
    status: {
      type: String,
      enum: ["active", "inactive", "frozen"],
      default: "active",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Account", accountSchema);
