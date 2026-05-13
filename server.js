import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "./src/config/database.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

connectDB();

app.listen(PORT, () => {
  console.log(`JAM Bank server is running on http://localhost:${PORT}`);
});
