# MongoDB Backend Setup - Complete Guide

## ✅ MongoDB Backend is Ready!

Your app has been converted from Supabase to MongoDB. Here's everything you need to know:

## 📋 What's Been Created

### MongoDB Configuration
- ✅ `src/mongodb/config.ts` - MongoDB connection configuration
- ✅ `.env` - Updated with MongoDB URI

### MongoDB Models (10 models)
- ✅ `Profile` - User profiles
- ✅ `Wallet` - Wallet information
- ✅ `Transaction` - All transactions
- ✅ `Beneficiary` - Favorite recipients
- ✅ `Notification` - User notifications
- ✅ `Bank` - Ethiopian banks
- ✅ `Merchant` - Merchants
- ✅ `SupportTicket` - Support tickets
- ✅ `Settings` - User settings
- ✅ `Reward` - Rewards and points

### MongoDB Services
- ✅ `auth.ts` - Profile creation, get/update profile, get wallet/settings/rewards
- ✅ `wallet.ts` - Send money, receive money, get transactions, get beneficiaries

### Test Screen
- ✅ `TestMongoDBScreen.tsx` - Full testing UI for all MongoDB operations

## 🚀 Quick Start

### Step 1: Install MongoDB

**Windows:**
1. Download MongoDB from https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. MongoDB will run as a service automatically

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt install mongodb
sudo systemctl start mongodb
```

### Step 2: Verify MongoDB is Running

Open terminal and run:
```bash
mongosh
```

If you see a MongoDB shell prompt, it's running. Type `exit` to quit.

### Step 3: Update .env (if needed)

Your `.env` file should have:
```env
MONGODB_URI=mongodb://localhost:27017/nole_wallet
EXPO_PUBLIC_APP_NAME=Nole
EXPO_PUBLIC_APP_ENV=development
```

If your MongoDB is running on a different port or has authentication, update the URI:
```env
# With authentication
MONGODB_URI=mongodb://username:password@localhost:27017/nole_wallet

# Remote MongoDB
MONGODB_URI=mongodb://your-server-ip:27017/nole_wallet
```

### Step 4: Start the App

```bash
npm start
```

The app will:
1. Check MongoDB connection on startup
2. Show "Connecting to database..." screen
3. If connected, show the main app
4. If not connected, show error screen with instructions

## 🧪 Test the Database

### Option 1: Use TestMongoDBScreen

Add this screen to your navigation:

```typescript
// In src/navigation/AppNavigator.tsx
import TestMongoDBScreen from '../screens/TestMongoDBScreen';

// Add to your navigator
<HomeStack.Screen name="TestMongoDB" component={TestMongoDBScreen} />
```

Then navigate to "TestMongoDB" screen and click **"🧪 Run All Tests"**

### Option 2: Quick Test in Any Screen

```typescript
import { connectToDatabase } from '@/mongodb/config';
import { Profile, Wallet, Transaction } from '@/mongodb/models';

// Test connection
useEffect(() => {
  const test = async () => {
    await connectToDatabase();
    
    // Create a profile
    const profile = new Profile({
      userId: 'user-123',
      email: 'test@example.com',
      fullName: 'Test User',
    });
    await profile.save();
    
    // Create wallet
    const wallet = new Wallet({
      profileId: profile._id.toString(),
      balance: 1000,
    });
    await wallet.save();
    
    // Send money
    const transaction = new Transaction({
      walletId: wallet._id.toString(),
      transactionType: 'send',
      amount: 100,
      fee: 0,
      netAmount: 100,
      balanceBefore: 1000,
      balanceAfter: 900,
      status: 'completed',
      reference: 'TEST-123',
    });
    await transaction.save();
    
    console.log('✅ All operations successful!');
  };
  
  test();
}, []);
```

## 💰 Send Money Example

Here's how to send money and insert into the database:

```typescript
import { sendMoney } from '@/mongodb/services';

// In your component
const handleSendMoney = async () => {
  const result = await sendMoney(walletId, {
    amount: 100,
    recipientPhone: '+251911234567',
    recipientName: 'John Doe',
    description: 'Payment for lunch'
  });

  if (result.error) {
    Alert.alert('Error', result.error.message);
  } else {
    // Success! Transaction saved to MongoDB
    Alert.alert('Success', `Sent ETB 100 to John Doe`);
    console.log('Transaction:', result.data);
  }
};
```

## 📊 Database Structure

### Collections in MongoDB

```
nole_wallet (database)
├── profiles (collection)
│   ├── userId, email, fullName, phoneNumber
│   ├── kycStatus, address, city, country
│   └── isOnboarded, isActive, timestamps
│
├── wallets (collection)
│   ├── profileId, balance, currency, status
│   ├── dailyLimit, monthlyLimit, dailySpent, monthlySpent
│   └── pinEnabled, timestamps
│
├── transactions (collection)
│   ├── walletId, transactionType, amount, fee, netAmount
│   ├── balanceBefore, balanceAfter, status
│   ├── reference, recipientName, recipientPhone
│   └── metadata, isFlagged, timestamps
│
├── beneficiaries (collection)
│   ├── walletId, name, phoneNumber
│   ├── isFavorite, transferCount, lastTransferAt
│   └── isActive, timestamps
│
├── notifications (collection)
│   ├── walletId, type, title, body
│   ├── isRead, readAt, isPushSent
│   └── timestamps
│
├── banks (collection)
│   ├── code, name, shortName, logoUrl
│   ├── isActive, sortOrder
│   └── timestamps
│
├── merchants (collection)
│   ├── name, businessName, merchantCode
│   ├── category, phone, email, logoUrl
│   ├── isActive, commissionRate
│   └── timestamps
│
├── supporttickets (collection)
│   ├── walletId, subject, description
│   ├── status, priority, category
│   └── assignedTo, resolvedAt, timestamps
│
├── settings (collection)
│   ├── walletId, notificationsEnabled, pushNotifications
│   ├── biometricEnabled, language, currency
│   └── autoLockEnabled, autoLockTimeout, timestamps
│
└── rewards (collection)
    ├── walletId, points, tier
    ├── totalEarned, totalRedeemed
    └── lastEarnedAt, lastRedeemedAt, timestamps
```

## 🔍 View Data in MongoDB

### Using MongoDB Shell (mongosh)

```bash
# Connect to MongoDB
mongosh

# Switch to database
use nole_wallet

# View all collections
show collections

# View profiles
db.profiles.find().pretty()

# View wallets
db.wallets.find().pretty()

# View transactions
db.transactions.find().pretty()

# Count documents
db.profiles.countDocuments()
db.transactions.countDocuments()

# Find specific document
db.profiles.findOne({ email: 'test@example.com' })
db.transactions.findOne({ reference: 'TEST-123' })
```

### Using MongoDB Compass (GUI)

1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `nole_wallet`
4. Browse all collections visually

## 🎯 Using Services in Your App

### Import Services

```typescript
// Auth services
import { createProfile, getProfile, updateProfile } from '@/mongodb/services';

// Wallet services
import { sendMoney, receiveMoney, getWallet, getTransactionHistory, getBeneficiaries } from '@/mongodb/services';
```

### Example: Create Profile (on sign up)

```typescript
const handleSignUp = async (email: string, password: string, fullName: string) => {
  // 1. Create Firebase auth user (or your auth provider)
  const user = await createFirebaseUser(email, password);
  
  // 2. Create MongoDB profile
  const result = await createProfile(user.uid, email, fullName);
  
  if (result.error) {
    Alert.alert('Error', result.error.message);
    return;
  }
  
  // Profile, wallet, settings, and rewards are auto-created!
  console.log('Profile created:', result.data);
};
```

### Example: Send Money

```typescript
import { useAuth } from '@/mongodb/services';

function SendMoneyScreen() {
  const [amount, setAmount] = useState('100');
  const [phone, setPhone] = useState('+251911234567');
  
  const handleSend = async () => {
    const result = await sendMoney(walletId, {
      amount: parseFloat(amount),
      recipientPhone: phone,
      recipientName: 'John Doe',
      description: 'Payment'
    });
    
    if (result.error) {
      Alert.alert('Error', result.error.message);
    } else {
      Alert.alert('Success', `Sent ETB ${amount}`);
      // Transaction is saved in MongoDB!
    }
  };
  
  return (
    <View>
      <TextInput value={amount} onChangeText={setAmount} />
      <TextInput value={phone} onChangeText={setPhone} />
      <Button title="Send Money" onPress={handleSend} />
    </View>
  );
}
```

### Example: Get Transaction History

```typescript
import { getTransactionHistory } from '@/mongodb/services';

const loadTransactions = async () => {
  const result = await getTransactionHistory(walletId, {
    limit: 20,
    offset: 0
  });
  
  if (result.data) {
    console.log('Transactions:', result.data);
    // Display in your UI
  }
};
```

## 🔄 Data Flow

### Send Money Flow

```
User sends money
    ↓
sendMoney() function called
    ↓
1. Check wallet balance
2. Check daily/monthly limits
3. Create transaction document
4. Save transaction to MongoDB
5. Update wallet balance
6. Update wallet spent amounts
7. Update or create beneficiary
    ↓
Transaction saved in MongoDB ✅
```

### Profile Creation Flow

```
User signs up
    ↓
createProfile() function called
    ↓
1. Create profile document
2. Create wallet document (balance: 0)
3. Create settings document
4. Create rewards document
    ↓
All documents saved to MongoDB ✅
```

## 🐛 Troubleshooting

### Error: "MongoDB connection failed"

**Solution:**
1. Make sure MongoDB is installed
2. Start MongoDB: `mongod` (or `brew services start mongodb-community` on Mac)
3. Verify it's running: `mongosh`
4. Restart your app

### Error: "ECONNREFUSED"

**Solution:**
- MongoDB is not running
- Start MongoDB service
- Check if port 27017 is available

### Error: "Authentication failed"

**Solution:**
- Update MONGODB_URI with username and password
- Or disable authentication in MongoDB (development only)

### Data not showing

**Solution:**
- Check MongoDB Compass to see if data is there
- Verify you're querying the correct database (`nole_wallet`)
- Check collection names (MongoDB uses lowercase, plural)

## 📱 Next Steps

1. **Start MongoDB**: Run `mongod` in terminal
2. **Start App**: Run `npm start`
3. **Test Connection**: App will check on startup
4. **Run Tests**: Use TestMongoDBScreen to test all operations
5. **Build UI**: Use the services in your screens

## 🎉 You're Ready!

Your MongoDB backend is fully functional:
- ✅ Models defined for all entities
- ✅ Services for CRUD operations
- ✅ Connection checking on app startup
- ✅ Send money inserts into transactions collection
- ✅ All data persists in MongoDB
- ✅ Error handling and validation

Start MongoDB and run your app! 🚀