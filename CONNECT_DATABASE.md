# Connect to Your Supabase Database

## ✅ You've Already Created the Tables!

Since you've already run the migration in Supabase dashboard, you just need to connect your app to it.

## 🔧 Step 1: Update Your .env File

Open the `.env` file in your project root and replace the placeholder values with your actual Supabase credentials:

```env
# Replace these with YOUR actual values from Supabase dashboard
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Keep these as they are
EXPO_PUBLIC_APP_NAME=NID Mahiber Wallet
EXPO_PUBLIC_APP_ENV=development
```

### Where to Find Your Credentials:

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**
3. **Click "Settings"** (gear icon in left sidebar)
4. **Click "API"** under "Configuration"
5. **Copy these two values**:
   - **Project URL** → Paste as `EXPO_PUBLIC_SUPABASE_URL`
   - **anon/public** key → Paste as `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## 🧪 Step 2: Test the Connection

### Option A: Quick Test in App

Add this to any screen (e.g., HomeScreen.tsx) to test:

```typescript
import { verifyConnection } from '@/supabase/utils/verifyConnection';
import { useEffect } from 'react';

export default function HomeScreen() {
  useEffect(() => {
    // This will test your connection when the app loads
    verifyConnection();
  }, []);

  // ... rest of your screen
}
```

Then run the app:
```bash
npm start
```

Check the console/terminal for connection results.

### Option B: Test in Supabase Dashboard

1. Go to **Supabase Dashboard** → **Table Editor**
2. You should see all your tables:
   - profiles
   - wallets
   - transactions
   - beneficiaries
   - banks
   - bank_accounts
   - bank_transfers
   - merchants
   - merchant_payments
   - bill_categories
   - bill_providers
   - bill_payments
   - airtime_purchases
   - rewards
   - promotions
   - notifications
   - settings
   - support_tickets
   - activity_logs
   - security_logs
   - disputes
   - ticket_messages
   - user_promotions

3. Click on **banks** table - you should see 15 Ethiopian banks
4. Click on **merchants** table - you should see 6 sample merchants
5. Click on **promotions** table - you should see 5 sample promotions

## ✅ Step 3: Verify Everything Works

### Test 1: Check Banks Data
```typescript
import { supabase } from '@/supabase';

const testBanks = async () => {
  const { data, error } = await supabase
    .from('banks')
    .select('*');
  
  console.log('Banks:', data); // Should show 15 banks
  console.log('Error:', error); // Should be null
};

testBanks();
```

### Test 2: Test Authentication
```typescript
import { useAuth } from '@/supabase';

// In your login screen
const { signIn } = useAuth();

// Try signing in with a test user
await signIn('test@example.com', 'password');
```

### Test 3: Check Your First User
After signing up/in, check in Supabase:
1. Go to **Table Editor** → **profiles**
2. You should see your user profile
3. Go to **Table Editor** → **wallets**
4. You should see a wallet with balance 0.00 (auto-created by trigger)

## 🎯 Complete Setup Checklist

- [ ] Updated `.env` with Supabase URL and Anon Key
- [ ] Restarted Expo server after updating `.env`
- [ ] Verified tables exist in Supabase Table Editor
- [ ] Tested connection with `verifyConnection()` utility
- [ ] Can see seed data (banks, merchants, promotions)
- [ ] Successfully signed up a test user
- [ ] Profile was auto-created in `profiles` table
- [ ] Wallet was auto-created in `wallets` table
- [ ] Rewards record was auto-created
- [ ] Settings record was auto-created

## 🐛 Common Issues & Solutions

### Issue: "Supabase credentials not found"
**Solution**: 
- Make sure `.env` file exists in project root
- Restart Expo server: Press `r` in terminal or `Ctrl+C` then `npm start`
- Check that variable names start with `EXPO_PUBLIC_`

### Issue: "Failed to connect to database"
**Solution**:
- Verify your Supabase URL is correct (should end with `.supabase.co`)
- Check your internet connection
- Make sure migration was run successfully in Supabase SQL Editor

### Issue: "Table does not exist"
**Solution**:
- Go to Supabase Dashboard → SQL Editor
- Run the migration SQL from `src/supabase/migrations/001_complete_schema.sql`
- Check for any errors in the SQL execution

### Issue: "RLS policy violation"
**Solution**:
- Make sure you're signed in
- Check that profile exists for the signed-in user
- Verify RLS policies were created (they're in the migration file)

### Issue: "Invalid API key"
**Solution**:
- Go to Supabase Dashboard → Settings → API
- Copy the **anon/public** key (NOT the service_role key)
- Make sure you didn't accidentally copy the service_role key

## 📱 Test Your App

Once connected, test these features:

1. **Sign Up**: Create a new account
   - Check Supabase → Authentication → Users (should see new user)
   - Check Supabase → Table Editor → profiles (should see profile)
   - Check Supabase → Table Editor → wallets (should see wallet)

2. **Sign In**: Login with existing account
   - Should load profile and wallet data

3. **Send Money**: Test a transaction
   - Check transactions table (should see new transaction)
   - Check wallet balance (should update automatically)
   - Check notifications table (should see notification)
   - Check activity_logs table (should see activity)

4. **View Banks**: Should see 15 Ethiopian banks

## 🎉 You're Connected!

Once you see the connection verification success message, your app is fully connected to Supabase!

### Next Steps:
1. Start building your UI screens
2. Use the services from `src/supabase/services/`
3. Use the `useAuth` hook for authentication state
4. All data will be stored in your Supabase database

## 📞 Need Help?

If you're having issues:
1. Check the console logs for error messages
2. Verify your `.env` credentials are correct
3. Make sure the migration SQL was run successfully
4. Check Supabase dashboard logs for any errors

## 🔐 Security Note

Your `.env` file contains sensitive credentials. Never commit it to version control. The `.gitignore` file should already exclude `.env`, but double-check:

```bash
# In .gitignore, make sure this line exists:
.env
```

---

**Your backend is ready to use!** 🚀