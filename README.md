# JAM Bank Backend API

A robust backend API for JAM Bank, providing secure banking operations including user authentication, account management, and transaction processing with support for both intra-bank and inter-bank transfers.

## Features

- **User Registration & Authentication**: Secure registration with BVN/NIN verification via NIBSS, JWT-based authentication
- **Account Management**: Create and manage savings/current accounts with automatic account number generation
- **Name Enquiry**: Perform account name enquiries for both internal and external accounts
- **Fund Transfers**: Support for intra-bank transfers and inter-bank transfers via NIBSS integration
- **Transaction History**: Comprehensive transaction logging and retrieval
- **KYC Compliance**: Integrated Know Your Customer verification using Nigerian banking standards

## Tech Stack

- **Runtime**: Node.js with ES6 modules
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **Security**: bcryptjs for password hashing
- **External Integration**: NIBSS API for banking operations
- **HTTP Client**: Axios for API calls

## Prerequisites

- Node.js (v14 or higher)
- MongoDB database
- NIBSS API credentials

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd jam-bank-backendapi
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:

   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/jam-bank
   JWT_SECRET=your-jwt-secret-key
   JWT_EXPIRES_IN=7d
   NIBSS_API_KEY=your-nibss-api-key
   NIBSS_API_SECRET=your-nibss-api-secret
   NIBSS_BANK_CODE=your-bank-code
   NIBSS_BANK_NAME=JAM Bank
   NIBSS_BASE_URL=https://nibssbyphoenix.onrender.com/api
   NIBSS_EMAIL=your-email@example.com
   USE_NIBSS_MOCK=true
   ```

   - Set `USE_NIBSS_MOCK=true` for local development to use the built-in NIBSS mock flow.
   - Remove or set `USE_NIBSS_MOCK=false` when connecting to a real NIBSS environment.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. For production:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new customer
- `POST /api/auth/login` - Login and receive JWT token

### Accounts

- `GET /api/accounts` - Get user's accounts (Protected)
- `GET /api/accounts/balance` - Get the current user's account balance (Protected)
- `GET /api/accounts/enquiry/:accountNumber` - Perform name enquiry (Protected)

### Transactions

- `POST /api/transactions/transfer` - Initiate a fund transfer (Protected)
- `GET /api/transactions/history` - Get transaction history (Protected)
- `GET /api/transactions/status/:reference` - Check the status of a specific transaction (Protected)

## Request/Response Examples

### Registration

```json
POST /api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "securepassword",
  "bvn": "12345678901",
  "nin": "1234567890123"
}
```

### Transfer

```json
POST /api/transactions/transfer
Authorization: Bearer <jwt-token>
{
  "fromAccount": "0012345678",
  "toAccount": "0098765432",
  "amount": 5000,
  "bank": "My Bank",
  "narration": "Payment for services"
}
```

## Testing with Postman

1. **Start the Server**: Ensure your API server is running on `http://localhost:5000` (run `npm run dev`).

2. **Install Postman**: Download and install Postman from [postman.com](https://www.postman.com/downloads/).

3. **Create a New Collection**:
   - Open Postman and click "New" > "Collection".
   - Name it "JAM Bank API".
   - Add a variable: Click on the collection, go to "Variables" tab, add `baseUrl` with initial value `http://localhost:5000`.

4. **Set Up Authentication**:
   - For protected routes, you'll need a JWT token from login.
   - After login, copy the token from the response and set it in the Authorization tab of subsequent requests.

5. **Sample Requests**:

   **Register a User**:
   - Method: POST
   - URL: `{{baseUrl}}/api/auth/register`
   - Body (raw JSON):
     ```json
     {
       "firstName": "John",
       "lastName": "Doe",
       "email": "john.doe@example.com",
       "password": "securepassword",
       "bvn": "12345678901",
       "nin": "1234567890123"
     }
     ```
   - **Note**: You can use either `bvn` or `nin` (or both). Use any random values for development/testing:
     - Example with only BVN: `"bvn": "12345678901"`
     - Example with only NIN: `"nin": "1234567890123"`
     - Example with both: Include both fields as shown above

   **Login**:
   - Method: POST
   - URL: `{{baseUrl}}/api/auth/login`
   - Body:
     ```json
     {
       "email": "john.doe@example.com",
       "password": "securepassword"
     }
     ```
   - Save the `token` from the response for use in protected routes.

   **Get Accounts** (Protected):
   - Method: GET
   - URL: `{{baseUrl}}/api/accounts`
   - Authorization: Bearer Token (paste the token from login)

   **Name Enquiry** (Protected):
   - Method: GET
   - URL: `{{baseUrl}}/api/accounts/enquiry/0012345678` (replace with actual account number)
   - Authorization: Bearer Token

   **Initiate Transfer** (Protected):
   - Method: POST
   - URL: `{{baseUrl}}/api/transactions/transfer`
   - Authorization: Bearer Token
   - Body:
     ```json
     {
       "fromAccount": "0012345678",
       "toAccount": "0098765432",
       "amount": 1000,
       "bank": "My Bank",
       "narration": "Test transfer"
     }
     ```

   **Get Transaction History** (Protected):
   - Method: GET
   - URL: `{{baseUrl}}/api/transactions/history`
   - Authorization: Bearer Token

6. **Environment Setup**:
   - Create an environment in Postman (top-right gear icon).
   - Add variables like `baseUrl` and `token` to reuse across requests.

7. **Saving Tokens for Protected Routes**:

   **Method 1: Auto-save with Multiple Token Support** (Recommended):

   **Step-by-Step Setup**:
   1. In Postman, click on your **Login** request
   2. Open the request script section:
      - In older Postman versions, click the **Tests** tab
      - In newer versions, click **Tests** or **Scripts** and then **Post-request Script** / **Post-res**
   3. Clear any existing code and paste this script:

   ```javascript
   if (pm.response.code === 200) {
     var jsonData = pm.response.json();
     var email = pm.request.body.raw
       ? JSON.parse(pm.request.body.raw).email
       : "unknown";
     var userKey = "token_" + email.split("@")[0]; // Creates token_john, token_jane, etc.
     pm.environment.set(userKey, jsonData.token);
     pm.environment.set("token", jsonData.token); // Also latest token
     console.log("Token saved as: " + userKey);
   }
   ```

   4. Click **Send** on the Login request
   5. After the response, check the **Console** (View > Show Postman Console) to see "Token saved as: token_john" (or whatever username)
   6. Your token is now automatically saved to your environment variables!

   **Where to Put the Code**:
   - ❌ **NOT** in Collection Variables
   - ❌ **NOT** in Environment Variables
   - ✅ **YES** in the **Tests** or **Post-request Script** section of the Login request

   **Important**: Put this code ONLY in the Login request's Tests/Post-request Script section. Not anywhere else.

   **Method 1 Alternative: Simple Manual Approach**:
   - If you don't want the script, use the simpler version:
     ```javascript
     if (pm.response.code === 200) {
       var jsonData = pm.response.json();
       pm.environment.set("token", jsonData.token);
       console.log("Token saved:", jsonData.token);
     }
     ```
   - **Note**: This only saves one token at a time. When you login as a new user, the previous token is lost.

   **Method 2: Manually Copy and Name Tokens**:
   - After login, copy the token from the response
   - Go to your environment variables (gear icon > Manage Environments)
   - Paste it as a new variable like `token_user1`, `token_user2`, etc.

   **Using Multiple Tokens in Protected Routes**:
   - After logging in with Method 1 (advanced), you'll have tokens like:
     - `{{token_john}}` for John's token
     - `{{token_jane}}` for Jane's token
     - `{{token}}` for the most recent login
   - In protected requests, click **Authorization** tab → **Bearer Token**
   - Enter the token variable you want to use: `{{token_john}}`, `{{token_jane}}`, or `{{token}}`
   - Send the request with that user's token

   **Using Token in Protected Routes**:
   - Go to any protected request (e.g., Get Accounts)
   - Click **Authorization** tab
   - Select **Bearer Token** from the dropdown
   - Enter `{{token}}` or `{{token_user1}}` in the Token field
   - Or manually paste the token

   **Example Test Script for Protected Routes**:

   ```javascript
   // Verify the token is set
   if (!pm.environment.get("token")) {
     console.error("No token found! Please login first.");
   } else {
     console.log(
       "Using token:",
       pm.environment.get("token").substring(0, 20) + "...",
     );
   }
   ```

8. **Testing Tips**:
   - Register multiple users to test transfers between accounts.
   - Check the response status and data for each request.
   - Use Postman's console (View > Show Postman Console) to debug requests.
   - For inter-bank transfers, ensure NIBSS credentials are configured in `.env`.

## Data Models

### Customer

- firstName, lastName, email, password (hashed)
- bvn, nin (optional, for KYC - at least one required during registration)
- isVerified, onboardingStatus

### Account

- customerId (reference to Customer)
- accountNumber, accountName
- accountType (savings/current)
- balance (default: 15000 NGN)
- currency (default: NGN)
- status (active/inactive/frozen)

### Transaction

- senderId, senderAccount, recipientAccount
- recipientName, recipientBank
- amount, type, category (intra-bank/inter-bank)
- status, reference, narration

## Security Features

- JWT authentication for protected routes
- Password hashing with bcryptjs
- BVN/NIN verification for customer onboarding
- Input validation and error handling
- Secure API key management for external services

## Development

- Uses ES6 modules
- Nodemon for development with auto-restart
- Structured MVC architecture
- Middleware for authentication and request processing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
