# Test Your Supabase Database Connection

## ✅ Your Database is Configured!

Your Supabase project: **Nole**
- URL: `https://nahnhjhbsvizjvwgnpex.supabase.co`
- Status: Ready to connect

## 🧪 How to Test the Connection

### Method 1: Use the Test Screen (Recommended)

I've created a test screen for you. Here's how to use it:

#### Step 1: Add the Test Screen to Your Navigation

Open `src/navigation/AppNavigator.tsx` and add the TestDBScreen to your navigator:

```typescript
// Add this import
import TestDBScreen from '../screens/TestDBScreen';

// Add to your stack navigator (example for HomeStack)
<HomeStack.Screen name="TestDB" component={TestDBScreen} />
```

#### Step 2: Navigate to the Test Screen

You can add a button in your app to navigate to the test screen, or temporarily add it to your home screen:

```typescript
// In any screen, add:
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();

// Add a button that navigates to test screen
<TouchableOpacity onPress={() => navigation.navigate('TestDB')}>
  <Text>Test Database</Text>
</TouchableOpacity>
```

#### Step 3: Run the Tests

1. Start your app: `npm start`
2. Navigate to the TestDB screen
3. Click **"🧪 Run All Tests"** button
4. Watch the console output and on-screen results

You should see:
- ✅ 15 Ethiopian banks fetched
- ✅ 6 merchants fetched
- ✅ 5 promotions fetched

### Method 2: Quick Console Test

Add this to any screen's `useEffect` to test immediately:

```typescript
import { verifyConnection } from '@/supabase/utils/verifyConnection';
import { useEffect } from 'react';

useEffect(() => {
  verifyConnection();
}, []);
```

Then check your console/terminal for results.

### Method 3: Direct Service Test

Test the actual services you'll use in your app:

```typescript
import { useAuth, getBanks, sendMoney } from '@/supabase';
import { useEffect } from 'react';

export default function HomeScreen() {
  const { signIn, wallet } = useAuth();

  useEffect(() => {
    testServices();
  }, []);

  const testServices = async () => {
    // Test 1: Fetch banks
    const banks = await getBanks();
    console.log('Banks:', banks);

    // Test 2: Sign up a test user
    // await signIn('test@example.com', 'password');
  };

  return <View>{/* Your UI */}</View>;
}
```

## 📊 What to Expect

When you run the tests, you should see:

### Console Output:
```
═══════════════════════════════════════════
📊 TEST 1: Fetching Banks from Database...
✅ Successfully fetched 15 banks:
   1. Commercial Bank of Ethiopia (CBE)
   2. Dashen Bank S.C. (DASH)
   3. Awash Bank S.C. (AWASH)
   4. Cooperative Bank of Oromia (CBO)
   ... and 12 more

📊 TEST 2: Fetching Merchants from Database...
✅ Successfully fetched 6 merchants:
   1. Shoa Supermarket
   2. Bole Cafe
   3. Addis Pharmacy
   ... and 3 more

📊 TEST 3: Fetching Active Promotions...
✅ Successfully fetched 5 active promotions:
   1. Welcome Bonus - WELCOME100
   2. Send Money Bonus - SEND2X
   ... and 3 more

═══════════════════════════════════════════
✅ ALL TESTS COMPLETED
═══════════════════════════════════════════
```

## ✅ Verification Checklist

After running the tests, verify:

- [ ] Can fetch banks (should see 15 banks)
- [ ] Can fetch merchants (should see 6 merchants)
- [ ] Can fetch promotions (should see 5 promotions)
- [ ] No errors in console
- [ ] Data displays correctly in the app

## 🎯 Test Your First Transaction

Once basic connection works, test a real transaction:

### Option A: Using the Test Screen
1. Click **"👤 Test Sign Up"** to create a test user
2. Note the email and password shown in the alert
3. Click **"💰 Test Transaction"** to create a test transaction
4. Check your Supabase dashboard to see the data

### Option B: Using Your App's Sign Up
1. Use your app's sign-up screen to create a real user
2. Check Supabase → Table Editor → profiles (should see your user)
3. Check Supabase → Table Editor → wallets (should see auto-created wallet)
4. Check Supabase → Table Editor → rewards (should see rewards record)
5. Check Supabase → Table Editor → settings (should see settings record)

## 🔍 Verify in Supabase Dashboard

1. **Go to**: https://nahnhjhbsvizjvwgnpex.supabase.co
2. **Click "Table Editor"** in left sidebar
3. **Check these tables**:

### Authentication
- Go to **Authentication** → **Users**
- You should see users you've created

### Data Tables
- **profiles** - Should show user profiles
- **wallets** - Should show wallets (auto-created)
- **transactions** - Should show any transactions
- **banks** - Should show 15 Ethiopian banks
- **merchants** - Should show 6 merchants
- **promotions** - Should show 5 promotions

## 🐛 If Something Goes Wrong

### Error: "Failed to fetch"
**Solution**: 
- Check your internet connection
- Verify the .env file has correct credentials
- Restart the Expo server

### Error: "Table does not exist"
**Solution**:
- Go to Supabase Dashboard → SQL Editor
- Run the migration from `src/supabase/migrations/001_complete_schema.sql`
- Refresh the app

### Error: "RLS policy violation"
**Solution**:
- Make sure you're signed in
- Check that profile exists for the user
- Verify RLS policies were created in migration

### No data showing
**Solution**:
- Check if seed data was inserted (run migration again if needed)
- Verify tables have data in Supabase Table Editor
- Check console for errors

## 🎉 Success Indicators

You'll know everything works when:

1. ✅ Test screen shows "✅ All tests passed!"
2. ✅ Can see 15 banks, 6 merchants, 5 promotions
3. ✅ Can sign up a new user
4. ✅ Wallet is auto-created with balance 0.00
5. ✅ Can create transactions
6. ✅ Data appears in Supabase dashboard

## 📱 Next Steps After Testing

Once connection is verified:

1. **Remove the test screen** from your navigation (or keep it for debugging)
2. **Start using services** in your actual screens:
   ```typescript
   import { useAuth, sendMoney, getTransactionHistory } from '@/supabase';
   ```
3. **Build your UI** using the service functions
4. **Test real user flows**: sign up → send money → view history

## 🚀 Quick Test Command

To quickly test without adding a screen, run this in your app:

```typescript
// Add to App.tsx temporarily
import { verifyConnection } from './src/supabase/utils/verifyConnection';

useEffect(() => {
  verifyConnection();
}, []);
```

Check the console output when the app loads.

---

**Your database is ready!** Start the app and run the tests to verify everything works. 🎉