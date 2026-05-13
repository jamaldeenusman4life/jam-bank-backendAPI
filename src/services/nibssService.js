import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const useMock = process.env.USE_NIBSS_MOCK === "true";

const nibssApi = axios.create({
  baseURL: process.env.NIBSS_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

const getAuthToken = async () => {
  if (useMock) {
    return "mock-token";
  }

  try {
    const response = await nibssApi.post("/auth/token", {
      apiKey: process.env.NIBSS_API_KEY,
      apiSecret: process.env.NIBSS_API_SECRET,
    });
    return response.data.token;
  } catch (error) {
    console.error(
      "NIBSS Authentication Error:",
      error.response?.data || error.message,
    );
    throw new Error(
      `Nibss Authentication Failed: ${error.response?.data?.message || error.message}`,
    );
  }
};

export const validateKyc = async (bvn, nin) => {
  try {
    if (!bvn && !nin) {
      throw new Error("Either BVN or NIN must be provided");
    }

    if (useMock) {
      return true;
    }

    const token = await getAuthToken();
    const headers = { Authorization: `Bearer ${token}` };

    let isValid = true;
    if (bvn) {
      const bvnRes = await nibssApi.post("/validateBvn", { bvn }, { headers });
      isValid = isValid && bvnRes.data?.success === true;
    }
    if (nin) {
      const ninRes = await nibssApi.post("/validateNin", { nin }, { headers });
      isValid = isValid && ninRes.data?.success === true;
    }
    return isValid;
  } catch (error) {
    console.error(
      "KYC Validation Error:",
      error.response?.data || error.message || error.message,
    );
    throw error;
  }
};

export const nameEnquiry = async (accountNumber) => {
  if (useMock) {
    return {
      accountName: "External Account",
      bank: "External Bank",
      accountNumber,
    };
  }

  try {
    const token = await getAuthToken();
    const response = await nibssApi.get(
      `/account/name-enquiry/${accountNumber}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Name Enquiry Error:", error.response?.data || error.message);
    throw error;
  }
};

export const processInterBankTransfer = async (transferData) => {
  if (useMock) {
    return {
      status: "completed",
      transactionId: `MOCK-${Date.now()}`,
    };
  }

  try {
    const token = await getAuthToken();
    const response = await nibssApi.post("/transfer", transferData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    console.error(
      "Inter-bank Transfer Error:",
      error.response?.data || error.message,
    );
    throw error;
  }
};
