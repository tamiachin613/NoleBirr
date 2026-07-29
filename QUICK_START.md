# Quick Start Guide - Ethiopian FinTech Wallet Backend

## ✅ What's Been Created

Your complete Supabase backend is now ready! Here's what was implemented:

### 📦 Files Created (20 files)

```
src/supabase/
├── client.ts                    # Supabase client with AsyncStorage
├── types.ts                     # Complete TypeScript types
├── index.ts                     # Barrel exports
├── components/
│   └── SupabaseProvider.tsx     # Auth provider for React Native
├── hooks/
│   └── useAuth.ts               # Authentication hook
├── migrations/
│   └── 001_complete_schema.sql  # Complete database schema
└── services/
    ├── auth.ts                  # Sign up, sign in, sign out
    ├── wallet.ts                # Send money, transactions, beneficiaries
    ├── banking.ts               # Bank accounts, transfers
    ├── merchant.ts              # Merchant payments
    ├── bills.ts                 # Bill payments, airtime
    ├── notifications.ts         # Notifications with real-time
    ├── settings.ts              # User preferences
    ├── support.ts               # Support tickets
    ├── rewards.ts               # Rewards & promotions
    └── security.ts              # Security & activity logs

README_BACKEND.md               # Full documentation
```

## 🚀 Next Steps

### 1. Configure Environment Variables

Open `.env` and replace with your actual Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
EXPO_PUBLIC_APP_NAME=NID Mahiber Wallet
EXPO_PUBLIC_APP_ENV=development
```

**Where to find these:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Copy **Project URL** and **anon/public** key

### 2. Set Up Database

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Click **New query**
4. Copy entire contents of `src/supabase/migrations/001_complete_schema.sql`
5. Paste into SQL editor
6. Click **Run** (or press Ctrl+Enter)

This creates:
- ✅ 23 tables
- ✅ 7 ENUM types
- ✅ 40+ indexes
- ✅ 7 trigger functions
- ✅ RLS policies
- ✅ Seed data (banks, merchants, promotions)

### 3. Enable Authentication

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable **Email** provider (should be enabled by default)
3. (Optional) Enable **Phone** for SMS authentication
4. Configure email templates in **Authentication** → **Email Templates**

### 4. Test the Connection

Create a test screen to verify everything works:

```typescript
// Example test in any screen
import { supabase } from '@/supabase';

const testConnection = async () => {
  const { data, error } = await supabase
    .from('banks')
    .select('count');
  
  console.log('Connection test:', { data, error });
};
```

## 📱 Using the Backend in Your App

### Example 1: Login Screen

```typescript
import { useAuth } from '@/supabase';

function LoginScreen() {
  const { signIn, signUp, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      await signIn(email, password);
      // User is now logged in, navigate to home
    } catch (err) {
      // Error is already set in hook state
    }
  };

  return (
    <View>
      <TextInput 
        value={email} 
        onChangeText={setEmail}
        placeholder="Email"
      />
      <TextInput 
        value={password} 
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
      />
      <Button 
        title={loading ? "Loading..." : "Login"} 
        onPress={handleLogin}
        disabled={loading}
      />
      {error && <Text style={{color: 'red'}}>{error}</Text>}
    </View>
  );
}
```

### Example 2: Wallet Screen

```typescript
import { useAuth } from '@/supabase';

function WalletScreen() {
  const { wallet, profile, signOut, loading } = useAuth();

  if (loading) return <Loading />;
  if (!wallet) return <Login />;

  return (
    <View>
      <Text>Welcome, {profile?.full_name}!</Text>
      <Text>Balance: ETB {wallet.balance.toFixed(2)}</Text>
      <Text>Status: {wallet.status}</Text>
      <Button title="Logout" onPress={signOut} />
    </View>
  );
}
```

### Example 3: Send Money

```typescript
import { sendMoney } from '@/supabase';

function SendMoneyScreen({ walletId }) {
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    setLoading(true);
    const result = await sendMoney(walletId, {
      amount: parseFloat(amount),
      recipient_phone: phone,
      recipient_name: 'John Doe',
      description: 'Payment'
    });

    if (result.error) {
      Alert.alert('Error', result.error.message);
    } else {
      Alert.alert('Success', 'Money sent successfully!');
      navigation.goBack();
    }
    setLoading(false);
  };

  return (
    <View>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="Amount"
        keyboardType="numeric"
      />
      <TextInput
        value={phone}
        onChangeText={setPhone}
        placeholder="Recipient Phone"
      />
      <Button 
        title={loading ? "Sending..." : "Send Money"} 
        onPress={handleSend}
        disabled={loading}
      />
    </View>
  );
}
```

### Example 4: Transaction History

```typescript
import { getTransactionHistory } from '@/supabase';
import { useState, useEffect } from 'react';

function TransactionsScreen({ walletId }) {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    const result = await getTransactionHistory(walletId, {
      limit: 20,
      offset: 0
    });

    if (result.data) {
      setTransactions(result.data);
    }
  };

  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View>
          <Text>{item.description}</Text>
          <Text>ETB {item.amount}</Text>
          <Text>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
      )}
    />
  );
}
```

### Example 5: Real-time Notifications

```typescript
import { subscribeToNotifications } from '@/supabase';
import { useEffect } from 'react';

function NotificationsScreen({ walletId }) {
  useEffect(() => {
    const unsubscribe = subscribeToNotifications(walletId, (notification) => {
      // Show push notification
      console.log('New notification:', notification);
      
      // Update UI
      // Show alert
      // Play sound
    });

    return () => unsubscribe();
  }, [walletId]);

  return <View>{/* Your notifications UI */}</View>;
}
```

## 🔑 Key Concepts

### ServiceResponse Pattern

All service functions return a consistent pattern:

```typescript
const result = await sendMoney(walletId, params);

if (result.error) {
  // Handle error
  console.error(result.error.message);
} else {
  // Use data
  console.log(result.data);
}
```

### Authentication State

The `useAuth` hook provides:

```typescript
const {
  user,        // Auth user object
  profile,     // User profile from profiles table
  wallet,      // User wallet
  loading,     // Loading state
  error,       // Error message
  signIn,      // Sign in function
  signUp,      // Sign up function
  signOut,     // Sign out function
  refreshProfile  // Refresh data
} = useAuth();
```

### Database Triggers (Automatic)

These happen automatically - you don't need to call them:

1. **Wallet Creation** - When profile is created, wallet, rewards, and settings are auto-created
2. **Balance Updates** - When transaction is completed, wallet balance updates automatically
3. **Points Awards** - Points are automatically awarded on transactions
4. **Notifications** - Notifications are automatically created on transactions
5. **Activity Logs** - Activities are automatically logged

## 🛠️ Available Services

### Authentication
- `signUp()` - Register new user
- `signIn()` - Login user
- `signOut()` - Logout user
- `getCurrentSession()` - Get current session
- `updateProfile()` - Update user profile

### Wallet
- `getWalletBalance()` - Get balance
- `getWallet()` - Get full wallet
- `sendMoney()` - Send money
- `receiveMoney()` - Receive money
- `getTransactionHistory()` - Get transactions
- `getBeneficiaries()` - Get beneficiaries

### Banking
- `getBanks()` - Get all banks
- `getBankAccounts()` - Get user's bank accounts
- `addBankAccount()` - Add bank account
- `initiateBankTransfer()` - Transfer to bank

### Bills & Airtime
- `getBillCategories()` - Get bill categories
- `payBill()` - Pay a bill
- `purchaseAirtime()` - Buy airtime/data

### Notifications
- `getNotifications()` - Get notifications
- `markNotificationAsRead()` - Mark as read
- `subscribeToNotifications()` - Real-time updates

### Settings
- `getSettings()` - Get user settings
- `updateSettings()` - Update settings
- `toggleNotifications()` - Toggle notifications

### Support
- `createTicket()` - Create support ticket
- `getMyTickets()` - Get user's tickets
- `addTicketMessage()` - Add message to ticket

### Rewards
- `getRewards()` - Get user rewards
- `getActivePromotions()` - Get available promotions
- `applyPromoCode()` - Apply promo code

## 🗄️ Database Tables Reference

| Table | Purpose | Access |
|-------|---------|--------|
| profiles | User profiles | User's own only |
| wallets | Wallet data | User's own only |
| transactions | All transactions | User's own only |
| beneficiaries | Saved recipients | User's own only |
| banks | Bank list | Public read |
| bank_accounts | Linked accounts | User's own only |
| bank_transfers | Transfer history | User's own only |
| merchants | Merchant list | Public read |
| merchant_payments | Payment history | User's own only |
| bill_categories | Bill types | Public read |
| bill_providers | Service providers | Public read |
| bill_payments | Bill payment history | User's own only |
| airtime_purchases | Airtime history | User's own only |
| rewards | User rewards | User's own only |
| promotions | Available promotions | Public read (active) |
| notifications | User notifications | User's own only |
| settings | User preferences | User's own only |
| support_tickets | Support tickets | User's own only |
| activity_logs | Activity history | User's own only |
| security_logs | Security events | User's own only |

## 🎯 Testing Checklist

- [ ] Database schema runs without errors
- [ ] Can create new user account
- [ ] Can login with existing account
- [ ] Wallet is auto-created on signup
- [ ] Can view wallet balance
- [ ] Can send money
- [ ] Can view transaction history
- [ ] Can add bank account
- [ ] Can make bank transfer
- [ ] Can pay bills
- [ ] Can purchase airtime
- [ ] Notifications are created automatically
- [ ] Real-time notifications work
- [ ] Settings can be updated
- [ ] Support tickets can be created

## 🐛 Troubleshooting

### "Supabase credentials not found"
- Check that `.env` file exists
- Verify `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set
- Restart the Expo server after changing `.env`

### "Failed to create user"
- Check Supabase dashboard → Authentication → Logs
- Ensure Email provider is enabled
- Check if email is already registered

### "RLS policy violation"
- Ensure user is authenticated
- Check that profile exists for the user
- Verify RLS policies were created in migration

### "Table does not exist"
- Run the migration SQL in Supabase SQL Editor
- Check Supabase dashboard → Table Editor to see if tables exist

## 📚 Additional Resources

- **Full Documentation**: See `README_BACKEND.md`
- **Supabase Docs**: https://supabase.com/docs
- **React Native Supabase**: https://supabase.com/docs/guides/getting-started/tutorials/with-expo

## 🎉 You're Ready!

Your backend is complete and ready to use. Start by:

1. Configuring `.env` with your Supabase credentials
2. Running the database migration
3. Testing authentication
4. Integrating services into your UI screens

All the hard work is done - the database, services, and hooks are ready to use!

## 💡 Pro Tips

1. **Use the barrel exports**: `import { sendMoney, useAuth } from '@/supabase';`
2. **Always check for errors**: All services return `{ data, error }`
3. **Leverage automatic triggers**: Don't manually update balances - triggers handle it
4. **Use real-time subscriptions**: For notifications and live updates
5. **Test RLS policies**: Ensure users can only access their own data

Happy coding! 🚀