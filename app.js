import express from "express";
import authRoutes from "./src/routes/authRoute.js";
import accountRoutes from "./src/routes/accountRoute.js";
import transactionRoutes from "./src/routes/transactionRoute.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);

app.get("/", (req, res) => {
  res.send("Banking API is running");
});

export default app;
