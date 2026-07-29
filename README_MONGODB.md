# MongoDB Backend - Ethiopian FinTech Wallet

## ✅ Complete MongoDB Backend Implementation

Your Ethiopian FinTech Wallet app has been fully converted from Supabase to MongoDB.

## 🎯 What This Backend Does

1. **Connects to MongoDB** - Checks connection on app startup
2. **Shows error if not connected** - Red screen with instructions
3. **Creates user profiles** - Auto-creates profile, wallet, settings, rewards
4. **Sends money** - Inserts transactions into MongoDB
5. **Fetches data** - Gets transactions, banks, merchants, etc.
6. **Manages beneficiaries** - Saves favorite recipients
7. **Tracks everything** - All operations logged in MongoDB

## 📁 MongoDB File Structure

```
src/mongodb/
├── config.ts                    # MongoDB connection
├── models/
│   ├── index.ts                # All models exported
│   ├── Profile.ts              # User profiles
│   ├── Wallet.ts               # Wallets
│   ├── Transaction.ts          # Transactions
│   ├── Beneficiary.ts          # Favorite recipients
│   ├── Notification.ts         # Notifications
│   ├── Bank.ts                 # Ethiopian banks
│   ├── Merchant.ts             # Merchants
│   ├── SupportTicket.ts        # Support tickets
│   ├── Settings.ts             # User settings
│   └── Reward.ts               # Rewards & points
└── services/
    ├── index.ts                # All services exported
    ├── auth.ts                 # Profile & auth services
    └── wallet.ts               # Wallet & transaction services

src/screens/
└── TestMongoDBScreen.tsx       # Test UI

.env                            # MongoDB URI
MONGODB_SETUP.md                # Setup guide
```

## 🚀 How to Use

### 1. Start MongoDB

**Windows:**
```bash
# MongoDB should run as a service automatically after installation
# Verify by running:
mongosh
```

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongodb
```

### 2. Start the App

```bash
npm start
```

The app will:
- Check MongoDB connection
- Show error if not connected
- Run normally if connected

### 3. Test the Database

Add TestMongoDBScreen to your navigation and run tests:

```typescript
import TestMongoDBScreen from '../screens/TestMongoDBScreen';

// Add to navigator
<HomeStack.Screen name="TestMongoDB" component={TestMongoDBScreen} />
```

## 💰 Send Money - Inserts into Database

When you send money, it **automatically inserts** into MongoDB:

```typescript
import { sendMoney } from '@/mongodb/services';

const result = await sendMoney(walletId, {
  amount: 100,
  recipientPhone: '+251911234567',
  recipientName: 'John Doe',
  description: 'Payment for lunch'
});

// Transaction is now in MongoDB!
// - transactions collection has new document
// - wallet balance updated
// - beneficiary created/updated
```

## 📊 Database Collections

All data is stored in MongoDB collections:

- **profiles** - User information
- **wallets** - Wallet balances and limits
- **transactions** - All money transfers
- **beneficiaries** - Favorite recipients
- **notifications** - User notifications
- **banks** - Ethiopian banks list
- **merchants** - Merchant list
- **supporttickets** - Support requests
- **settings** - User preferences
- **rewards** - Points and tiers

## 🔍 Verify Data is Inserted

### Using MongoDB Shell

```bash
mongosh

use nole_wallet

# See all transactions
db.transactions.find().pretty()

# See all profiles
db.profiles.find().pretty()

# Count transactions
db.transactions.countDocuments()

# Find specific transaction
db.transactions.findOne({ reference: "SEND-1234567890" })
```

### Using MongoDB Compass

1. Download: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Select: `nole_wallet` database
4. Browse collections visually

## 🎯 Using in Your App

### Import Services

```typescript
// Auth
import { createProfile, getProfile, updateProfile } from '@/mongodb/services';

// Wallet
import { sendMoney, receiveMoney, getWallet, getTransactionHistory, getBeneficiaries } from '@/mongodb/services';
```

### Example: Sign Up

```typescript
const handleSignUp = async (email, password, fullName) => {
  // Create profile (auto-creates wallet, settings, rewards)
  const result = await createProfile(userId, email, fullName);
  
  if (result.error) {
    Alert.alert('Error', result.error.message);
    return;
  }
  
  // Success! Everything is in MongoDB
  console.log('Profile created:', result.data);
};
```

### Example: Send Money

```typescript
const handleSendMoney = async () => {
  const result = await sendMoney(walletId, {
    amount: 100,
    recipientPhone: '+251911234567',
    recipientName: 'John Doe'
  });
  
  if (result.error) {
    Alert.alert('Error', result.error.message);
  } else {
    Alert.alert('Success', 'Money sent!');
    // Transaction saved to MongoDB
  }
};
```

## 🔄 How It Works

### App Startup
1. App loads
2. Checks MongoDB connection
3. If connected → Shows main app
4. If not connected → Shows error screen

### Send Money
1. User enters amount and recipient
2. `sendMoney()` is called
3. Checks wallet balance
4. Creates transaction in MongoDB
5. Updates wallet balance
6. Updates beneficiary
7. Returns success/error

### Data Storage
- All data stored in MongoDB
- Collections: profiles, wallets, transactions, etc.
- Auto-generated IDs
- Timestamps on all documents

## 🐛 Common Issues

### MongoDB Not Running
**Error:** "MongoDB connection failed"

**Solution:**
```bash
# Start MongoDB
mongod

# Or on Mac:
brew services start mongodb-community
```

### Port Already in Use
**Error:** "ECONNREFUSED"

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not, start it
mongod --port 27017
```

### Data Not Showing
**Solution:**
```bash
# Connect to MongoDB
mongosh

# Check database
use nole_wallet

# View collections
show collections

# View data
db.transactions.find().pretty()
```

## 📱 Features

✅ **Connection Check** - App verifies MongoDB on startup
✅ **Error Handling** - Shows error screen if not connected
✅ **Profile Creation** - Auto-creates profile, wallet, settings, rewards
✅ **Send Money** - Inserts transactions into MongoDB
✅ **Receive Money** - Updates wallet balance
✅ **Transaction History** - Fetches all transactions
✅ **Beneficiaries** - Saves favorite recipients
✅ **Banks & Merchants** - Pre-loaded data
✅ **Notifications** - User notifications
✅ **Support Tickets** - Help requests

## 🎉 You're Ready!

1. **Start MongoDB**: `mongod`
2. **Start App**: `npm start`
3. **Test**: Use TestMongoDBScreen
4. **Build**: Use services in your screens

All data is stored in MongoDB and persists between app sessions! 🚀