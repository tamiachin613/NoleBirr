# Ethiopian FinTech Wallet - Supabase Backend

Complete Supabase backend implementation for the NID Mahiber Wallet mobile app.

## 📁 Project Structure

```
src/supabase/
├── client.ts                 # Supabase client configuration
├── types.ts                  # TypeScript database types
├── index.ts                  # Barrel exports
├── migrations/
│   └── 001_complete_schema.sql  # Complete database schema
├── services/
│   ├── auth.ts               # Authentication service
│   ├── wallet.ts             # Wallet & transaction service
│   ├── banking.ts            # Bank accounts & transfers
│   ├── merchant.ts           # Merchant payments
│   ├── bills.ts              # Bill payments & airtime
│   ├── notifications.ts      # Notifications service
│   ├── settings.ts           # User settings
│   ├── support.ts            # Support tickets
│   ├── rewards.ts            # Rewards & promotions
│   └── security.ts           # Security & activity logs
└── hooks/
    └── useAuth.ts            # React authentication hook
```

## 🚀 Setup Instructions

### 1. Environment Configuration

Update `.env` with your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
EXPO_PUBLIC_APP_NAME=NID Mahiber Wallet
EXPO_PUBLIC_APP_ENV=development
```

### 2. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `src/supabase/migrations/001_complete_schema.sql`
4. Click **Run** to execute the migration

This will create:
- 23 tables with proper relationships
- 7 ENUM types
- 40+ indexes for performance
- 6 trigger functions for automation
- RLS policies for security
- Seed data for banks, bill providers, merchants, and promotions

### 3. Enable Authentication

In Supabase dashboard:
1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Configure email templates if needed
4. (Optional) Enable **Phone** provider for SMS authentication

### 4. Install Dependencies

```bash
npm install
```

Dependencies already installed:
- `@supabase/supabase-js` - Supabase client
- `@supabase/ssr` - SSR support
- `@react-native-async-storage/async-storage` - Session persistence

## 📊 Database Schema

### Tables Overview

#### Authentication
- **profiles** - User profile information

#### Wallet
- **wallets** - User wallets with balance and limits
- **transactions** - All financial transactions
- **beneficiaries** - Favorite recipients

#### Banking
- **banks** - Bank reference data
- **bank_accounts** - User's linked bank accounts
- **bank_transfers** - Bank transfer records

#### Merchant Payments
- **merchants** - Merchant information
- **merchant_payments** - Payment records

#### Bills & Utilities
- **bill_categories** - Bill category types
- **bill_providers** - Service providers
- **bill_payments** - Bill payment records

#### Mobile Services
- **airtime_purchases** - Airtime/data purchases

#### Rewards
- **rewards** - User reward points and tiers
- **promotions** - Available promotions
- **user_promotions** - User's redeemed promotions

#### Notifications
- **notifications** - User notifications

#### Security
- **security_logs** - Security event logs

#### Settings
- **settings** - User preferences

#### Support
- **support_tickets** - Support ticket records
- **ticket_messages** - Ticket message threads

#### Activity
- **activity_logs** - User activity tracking
- **disputes** - Transaction disputes

### Key Relationships

```
auth.users (1) ←→ (1) profiles
profiles (1) ←→ (1) wallets
wallets (1) ←→ (N) transactions
wallets (1) ←→ (N) beneficiaries
wallets (1) ←→ (N) bank_accounts
wallets (1) ←→ (N) bank_transfers
wallets (1) ←→ (N) merchant_payments
wallets (1) ←→ (N) bill_payments
wallets (1) ←→ (N) airtime_purchases
wallets (1) ←→ (N) notifications
wallets (1) ←→ (N) rewards
wallets (1) ←→ (N) activity_logs
profiles (1) ←→ (N) security_logs
profiles (1) ←→ (N) support_tickets
```

## 🔐 Security

### Row Level Security (RLS)

All tables have RLS enabled with policies ensuring:
- Users can only access their own data
- Public read access for reference data (banks, merchants, promotions)
- Secure data isolation between users

### Authentication Flow

1. User signs up with email/phone and password
2. Auth user created in `auth.users`
3. Profile created in `profiles` table
4. Trigger automatically creates:
   - Wallet with default limits
   - Rewards record
   - Settings record
5. User can immediately start using the app

## 🎯 Features Implemented

### Core Wallet Features
- ✅ User Registration & Login
- ✅ Wallet Balance Management
- ✅ Send Money
- ✅ Receive Money
- ✅ Transaction History
- ✅ Beneficiaries Management

### Banking
- ✅ Bank Account Management
- ✅ Bank Transfers (Internal/External/Telebirr)
- ✅ Ethiopian Banks Support (CBE, Dashen, Awash, etc.)

### Services
- ✅ Merchant Payments
- ✅ QR Payment (Placeholder)
- ✅ Bill Payments (Electricity, Water, Internet, TV)
- ✅ Airtime & Data Purchases

### Rewards & Notifications
- ✅ Points System
- ✅ Tier-based Rewards (Bronze/Silver/Gold/Platinum)
- ✅ Promotions & Promo Codes
- ✅ Real-time Notifications

### Security & Support
- ✅ Security Logs
- ✅ Activity Logs
- ✅ Support Tickets
- ✅ Dispute Management

### Settings
- ✅ Notification Preferences
- ✅ Theme & Language
- ✅ Biometric Auth
- ✅ Transaction Limits
- ✅ Privacy Settings

## 📱 Usage in React Native

### Basic Usage

```typescript
import { useAuth, sendMoney, getTransactionHistory } from '@/supabase';

// In your component
function HomeScreen() {
  const { user, profile, wallet, signIn, signOut, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  
  if (!user) {
    return <LoginScreen onLogin={signIn} />;
  }

  return (
    <WalletScreen 
      wallet={wallet}
      profile={profile}
      onLogout={signOut}
    />
  );
}
```

### Making Transactions

```typescript
import { sendMoney, getTransactionHistory } from '@/supabase';

// Send money
const result = await sendMoney(wallet.id, {
  amount: 100,
  recipient_phone: '+251911234567',
  recipient_name: 'John Doe',
  description: 'Payment for lunch'
});

if (result.error) {
  console.error('Transaction failed:', result.error);
} else {
  console.log('Transaction successful:', result.data);
}

// Get transaction history
const { data: transactions } = await getTransactionHistory(wallet.id, {
  limit: 20,
  offset: 0
});
```

### Bill Payments

```typescript
import { payBill, getBillCategories } from '@/supabase';

// Get bill categories
const { data: categories } = await getBillCategories();

// Pay electricity bill
const result = await payBill(wallet.id, {
  provider_id: 'eeu-provider-id',
  account_number: '123456789',
  amount: 500,
  customer_name: 'John Doe'
});
```

### Notifications

```typescript
import { 
  getNotifications, 
  subscribeToNotifications 
} from '@/supabase';

// Get notifications
const { data: notifications } = await getNotifications(wallet.id, {
  unreadOnly: true
});

// Subscribe to real-time notifications
const unsubscribe = subscribeToNotifications(wallet.id, (notification) => {
  console.log('New notification:', notification);
  // Show push notification
});
```

## 🔧 Database Functions

### Available Functions

1. **get_wallet_balance(p_wallet_id)** - Get current wallet balance
2. **get_transaction_history(p_wallet_id, p_limit, p_offset, p_type)** - Get paginated transactions
3. **get_daily_spending(p_wallet_id, p_date)** - Get daily spending summary
4. **generate_reference(prefix)** - Generate unique transaction reference

### Triggers

1. **update_updated_at_column** - Auto-update timestamps
2. **create_wallet_on_profile** - Auto-create wallet on profile creation
3. **update_wallet_balance** - Auto-update balance on transaction completion
4. **award_points_on_transaction** - Auto-award reward points
5. **create_transaction_notification** - Auto-create notifications
6. **log_transaction_activity** - Auto-log activities
7. **update_reward_tier** - Auto-update reward tier

## 🌱 Seed Data

Pre-loaded data includes:

### Banks (15 banks)
- Commercial Bank of Ethiopia (CBE)
- Dashen Bank
- Awash Bank
- Cooperative Bank of Oromia
- And 11 more Ethiopian banks

### Bill Providers
- Ethiopian Electric Utility (EEU)
- Addis Ababa Water & Sewerage Authority (AAWSA)
- Ethio Telecom
- DStv Ethiopia
- Zuku Ethiopia

### Merchants (6 sample merchants)
- Shoa Supermarket
- Bole Cafe
- Addis Pharmacy
- Total Gas Station
- Lemi Mall
- Ethiopian Airlines

### Promotions (5 sample promotions)
- Welcome Bonus
- Send Money Bonus
- Bill Payment Discount
- Airtime Special
- Gold Tier Rewards

## 🚨 Important Notes

### Security
- Never expose your `service_role` key in the client app
- Always use the anon key for client-side operations
- RLS policies ensure data isolation
- All sensitive operations require authentication

### Performance
- Indexes on all foreign keys and frequently queried columns
- Pagination support for large datasets
- Real-time subscriptions for notifications
- Optimized queries with proper joins

### Production Considerations
1. Enable email confirmation in Supabase
2. Set up SMS provider for phone authentication
3. Configure CORS settings
4. Set up database backups
5. Monitor query performance
6. Enable audit logging
7. Set up rate limiting
8. Configure webhooks for real-time events

## 📝 API Reference

See individual service files for complete API documentation:
- `services/auth.ts` - Authentication
- `services/wallet.ts` - Wallet operations
- `services/banking.ts` - Banking
- `services/merchant.ts` - Merchant payments
- `services/bills.ts` - Bills & airtime
- `services/notifications.ts` - Notifications
- `services/settings.ts` - Settings
- `services/support.ts` - Support tickets
- `services/rewards.ts` - Rewards & promotions
- `services/security.ts` - Security & logs

## 🤝 Integration with UI

The backend is designed to work seamlessly with your existing React Native UI. All service functions return a consistent `ServiceResponse<T>` format:

```typescript
type ServiceResponse<T> = {
  data: T | null;
  error: { message: string; code?: string } | null;
};
```

This allows for easy error handling and type safety throughout your app.

## 📄 License

This project is part of the NID Mahiber Wallet application.

## 👨‍💻 Support

For issues or questions, create a support ticket in the app or contact the development team.