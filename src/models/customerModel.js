import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    bvn: { type: String },
    nin: { type: String },
    isVerified: { type: Boolean, default: false },
    onboardingStatus: {
      type: String,
      enum: ["pending", "verified", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

customerSchema.index(
  { bvn: 1 },
  {
    unique: true,
    partialFilterExpression: { bvn: { $exists: true, $ne: null } },
  },
);
customerSchema.index(
  { nin: 1 },
  {
    unique: true,
    partialFilterExpression: { nin: { $exists: true, $ne: null } },
  },
);

export default mongoose.model("Customer", customerSchema);
