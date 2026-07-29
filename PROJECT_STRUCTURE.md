# Nole Wallet - Project Structure

## Clean Separation: Frontend (React Native) + Backend (Node.js + MongoDB)

## 📁 Project Organization

```
NID_mahiber_APP/
│
├── backend/                    # NODE.JS BACKEND (Server-side)
│   ├── package.json            # Backend dependencies
│   ├── tsconfig.json           # TypeScript config
│   ├── .env                    # Backend secrets (MongoDB, JWT, etc.)
│   └── src/
│       ├── server.ts           # Express server entry point
│       ├── config/
│       │   └── database.ts     # MongoDB connection
│       ├── models/             # Mongoose schemas
│       │   ├── Profile.ts
│       │   ├── Wallet.ts
│       │   ├── Transaction.ts
│       │   └── ...
│       ├── controllers/        # Business logic
│       │   ├── authController.ts
│       │   └── walletController.ts
│       ├── routes/             # API routes
│       │   ├── auth.ts
│       │   └── wallet.ts
│       └── middleware/         # Auth, validation, error handling
│
├── src/                        # REACT NATIVE FRONTEND (Mobile App)
│   ├── screens/                # UI screens
│   │   ├── HomeScreen.tsx
│   │   ├── WalletScreen.tsx
│   │   └── ...
│   ├── components/             # Reusable UI components
│   ├── navigation/             # Navigation setup
│   ├── theme/                  # Colors, fonts, styles
│   └── services/               # API service layer (calls backend)
│       ├── api.ts              # HTTP client
│       ├── authService.ts      # Auth API calls
│       └── walletService.ts    # Wallet API calls
│
├── .env                        # Frontend config (API URL, etc.)
├── package.json                # Frontend dependencies
├── App.tsx                     # React Native entry point
└── README.md                   # Main documentation
```

## 🔒 Security Architecture

### Frontend (React Native)
- **NO direct database access**
- **NO MongoDB credentials**
- **NO sensitive backend logic**
- Only communicates via HTTP/HTTPS API calls
- Stores only tokens (JWT) locally

### Backend (Node.js + Express)
- **Holds all database credentials**
- **Connects to MongoDB**
- **Validates all requests**
- **Business logic lives here**
- **Never exposes database to frontend**

## 🔄 Data Flow

```
┌─────────────────┐
│  React Native   │
│   (Frontend)    │
│                 │
│  - UI Screens   │
│  - User Input   │
│  - API Calls    │
└────────┬────────┘
         │
         │ HTTP/HTTPS (REST API)
         │
         ↓
┌─────────────────┐
│  Express Server │
│   (Backend)     │
│                 │
│  - Validation   │
│  - Business Logic│
│  - Auth Check   │
└────────┬────────┘
         │
         │ Mongoose ODM
         │
         ↓
┌─────────────────┐
│     MongoDB     │
│   (Database)    │
│                 │
│  - Profiles     │
│  - Wallets      │
│  - Transactions │
└─────────────────┘
```

## 🚀 How to Run

### Backend (Node.js + MongoDB)
```bash
# 1. Start MongoDB
mongod

# 2. Go to backend folder
cd backend

# 3. Install dependencies
npm install

# 4. Seed database (first time only)
npm run seed

# 5. Start backend server
npm run dev

# Server runs on http://localhost:5000
```

### Frontend (React Native)
```bash
# 1. From project root, install dependencies
npm install

# 2. Start Expo
npm start

# 3. Run on device/simulator
# Press 'i' for iOS, 'a' for Android
```

## 📡 API Communication

### Frontend makes API calls:
```typescript
// src/services/api.ts
const API_URL = 'http://localhost:5000/api';

export const sendMoney = async (data: any) => {
  const response = await fetch(`${API_URL}/wallet/send`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return response.json();
};
```

### Backend receives and processes:
```typescript
// backend/src/routes/wallet.ts
router.post('/send', authenticate, async (req, res) => {
  // Validate input
  // Check wallet balance
  // Create transaction
  // Update wallet
  // Return response
});
```

## 🔐 Security

### What's in Backend (.env - NEVER exposed to frontend):
```env
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB_NAME=Nole
JWT_SECRET=secret_key
```

### What's in Frontend (.env - Can be public):
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
EXPO_PUBLIC_APP_NAME=Nole
```

## ✅ Benefits of This Structure

1. **Security**: Database credentials never leave backend
2. **Scalability**: Backend can be deployed separately
3. **Maintainability**: Clear separation of concerns
4. **Testing**: Backend API can be tested independently
5. **Flexibility**: Can add web app, iOS, Android clients
6. **Performance**: Backend can be optimized without touching frontend

## 📝 Next Steps

1. **Backend**: Add routes, controllers, models
2. **Frontend**: Create API service layer
3. **Testing**: Test API endpoints with Postman
4. **Deployment**: Deploy backend to cloud (Heroku, AWS, etc.)

## 🎯 Key Points

- ❌ Frontend NEVER connects to MongoDB directly
- ✅ Frontend ONLY calls backend API
- ✅ Backend handles ALL database operations
- ✅ Backend validates ALL requests
- ✅ Backend contains ALL sensitive data