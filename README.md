# NoleBirr Wallet - Enterprise FinTech Application

A full-stack mobile wallet application built with React Native (Expo) and Node.js/Express backend with MongoDB.

## 📱 Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Wallet Management**: Balance tracking, deposits, withdrawals, and transfers
- **Transaction History**: Complete transaction records with filtering
- **Beneficiary Management**: Save and manage frequent recipients
- **Notifications**: Real-time transaction and security notifications
- **KYC Support**: Identity verification workflow
- **Admin Dashboard**: Administrative controls and analytics
- **Secure Storage**: Encrypted local storage for sensitive data
- **Biometric Authentication**: Optional biometric login support

## 🏗️ Architecture

### Frontend (React Native + Expo)
- **Framework**: React Native with Expo SDK 54
- **Navigation**: React Navigation 7 (Stack + Tab navigators)
- **State Management**: React Context API
- **Secure Storage**: Expo Secure Store
- **UI Components**: Custom components with Linear Gradients
- **Icons**: Lucide React Native

### Backend (Node.js + Express)
- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting, bcrypt
- **Validation**: Zod schemas
- **Logging**: Custom logger utility

## 📁 Project Structure

```
NID_mahiber_APP/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── config/         # Configuration (env, database)
│   │   ├── constants/      # App constants and error messages
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── models/         # Mongoose models
│   │   ├── repositories/   # Data access layer
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helper utilities
│   ├── .env                # Environment variables
│   └── server.ts           # Entry point
│
├── src/                    # Frontend React Native app
│   ├── components/         # Reusable UI components
│   ├── context/           # React Context (Auth)
│   ├── navigation/        # Navigation configs
│   ├── screens/           # Screen components
│   ├── services/          # API services
│   ├── theme/             # Colors, typography
│   └── types/             # TypeScript types
│
├── .env                   # Frontend environment variables
├── App.tsx                # App entry point
└── package.json           # Dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- MongoDB (local or Atlas)
- Expo CLI
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd NID_mahiber_APP
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

3. **Install frontend dependencies**
   ```bash
   npm install
   ```

4. **Configure environment variables**

   Backend (`backend/.env`):
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=your-super-secure-jwt-secret-key-here
   JWT_EXPIRES_IN=7d
   MONGODB_URI=mongodb://localhost:27017/nole-wallet
   CORS_ORIGIN=http://localhost:3000,http://localhost:8081
   ```

   Frontend (`.env`):
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:5000/api
   EXPO_PUBLIC_APP_NAME=Nole Wallet
   ```

5. **Start MongoDB** (if using local instance)
   ```bash
   # Windows
   net start MongoDB

   # macOS/Linux
   sudo systemctl start mongod
   ```

6. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on http://localhost:5000

7. **Start the frontend app**
   ```bash
   npm start
   ```
   Scan QR code with Expo Go app or press 'i' for iOS simulator, 'a' for Android emulator

## 🔐 Security Features

- **Password Hashing**: bcrypt with 12 rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Zod schema validation
- **CORS Protection**: Configured allowed origins
- **Helmet Security**: Security headers
- **Secure Storage**: Expo Secure Store for tokens
- **Password Strength**: Minimum 8 chars, uppercase, lowercase, number

## 📊 Database Schema

### User
- Email, password (hashed), fullName, phoneNumber
- Role (user/admin), KYC status
- Email/phone verification flags
- Timestamps

### Wallet
- User reference (one-to-one)
- Balance, currency, status
- Daily/monthly limits and spending
- PIN protection

### Transaction
- Wallet and user references
- Type (deposit/withdrawal/transfer/refund)
- Status, amount, currency
- Balance before/after
- Reference number

### Beneficiary
- Wallet and user references
- Name, phone, email
- Transfer count, favorite flag

### Notification
- Wallet and user references
- Type, title, message
- Read status, push sent flag

## 🔑 Authentication Flow

1. **Registration**
   - User submits registration form
   - Backend validates input and checks for duplicates
   - Password is hashed with bcrypt
   - User and wallet created in database
   - JWT token generated and returned

2. **Login**
   - User submits credentials
   - Backend verifies password hash
   - JWT token generated
   - Token stored in SecureStore
   - User redirected to Home

3. **Session Management**
   - Token attached to all API requests
   - Backend validates token on protected routes
   - Auto-logout on token expiration/invalidation
   - Persistent login across app restarts

## 🧪 Testing

### Backend API Testing

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123",
    "fullName": "Test User"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Wallet
- `GET /api/wallet` - Get wallet details
- `GET /api/wallet/statistics` - Get wallet statistics
- `POST /api/wallet/deposit` - Deposit funds
- `POST /api/wallet/withdraw` - Withdraw funds
- `POST /api/wallet/transfer` - Transfer funds
- `GET /api/wallet/transactions` - Get transactions
- `GET /api/wallet/transactions/:id` - Get transaction by ID
- `POST /api/wallet/transactions/:id/cancel` - Cancel transfer

### Admin
- `GET /api/admin/banks` - Get all banks
- `GET /api/admin/merchants` - Get all merchants
- `GET /api/admin/dashboard` - Get admin dashboard stats

## 🛡️ Security Best Practices

1. **Never commit `.env` files** - Use environment variables
2. **Change JWT_SECRET** in production to a strong random string
3. **Use HTTPS** in production
4. **Enable MongoDB authentication** in production
5. **Regular security audits** with `npm audit`
6. **Keep dependencies updated**
7. **Implement rate limiting** for production
8. **Use strong passwords** (enforced on frontend and backend)

## 🐛 Known Issues

- None currently identified

## 📈 Performance Optimizations

- MongoDB connection pooling
- Database indexes on frequently queried fields
- React Native FlatList for large lists
- Memoization with useMemo/useCallback
- Image optimization
- Lazy loading where applicable

## 🔄 Recent Updates

- ✅ Complete authentication system with JWT
- ✅ Password strength validation
- ✅ Secure password hashing with bcrypt
- ✅ MongoDB connection with proper error handling
- ✅ Input validation with Zod
- ✅ Rate limiting on auth endpoints
- ✅ Request ID tracking
- ✅ Comprehensive error handling
- ✅ User profile management
- ✅ Logout functionality
- ✅ Success/error messages
- ✅ TypeScript strict mode
- ✅ Security best practices

## 📄 License

Proprietary - All rights reserved

## 👥 Authors

- Nole Wallet Development Team

## 📞 Support

For support, email support@nolewallet.com or create an issue in the repository."# NoleBirr" 
