import React from 'react';
import { Platform, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Home, Wallet, Grid3X3, ArrowLeftRight, User } from 'lucide-react-native';
import { Colors, Shadows } from '../theme/colors';
import type { RootTabParamList } from '../types';

// Screens
import HomeScreen from '../screens/HomeScreen';
import WalletScreen from '../screens/WalletScreen';
import ServicesScreen from '../screens/ServicesScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Action Screens
import {
  SendMoneyScreen,
  ReceiveMoneyScreen,
  QrPayScreen,
  ScanQrScreen,
  BankTransferScreen,
  NotificationsScreen,
  TransactionDetailsScreen,
  SpendingAnalyticsScreen,
  PromotionsScreen,
  RewardsScreen,
} from '../screens/ActionScreens';

import type {
  HomeStackParamList,
  WalletStackParamList,
  ServicesStackParamList,
  TransactionsStackParamList,
  ProfileStackParamList,
} from '../types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const WalletStack = createNativeStackNavigator<WalletStackParamList>();
const ServicesStack = createNativeStackNavigator<ServicesStackParamList>();
const TransactionsStack = createNativeStackNavigator<TransactionsStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

const stackScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right' as const,
  contentStyle: { backgroundColor: Colors.background },
};

// ─── Placeholder Screen Component ────────────────────────────────────────────
function PlaceholderScreen({ title, emoji }: { title: string; emoji: string }) {
  const navigation = useNavigation();
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 48, marginBottom: 16 }}>{emoji}</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' }}>{title}</Text>
      <Text style={{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 8, marginBottom: 20 }}>
        This feature is coming soon
      </Text>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: Colors.primary }}>← Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Home Stack ──────────────────────────────────────────────────────────────
function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="SendMoney" component={SendMoneyScreen} />
      <HomeStack.Screen name="ReceiveMoney" component={ReceiveMoneyScreen} />
      <HomeStack.Screen name="QrPay" component={QrPayScreen} />
      <HomeStack.Screen name="ScanQr" component={ScanQrScreen} />
      <HomeStack.Screen name="BankTransfer" component={BankTransferScreen} />
      <HomeStack.Screen name="Notifications" component={NotificationsScreen} />
      <HomeStack.Screen name="TransactionDetails" component={TransactionDetailsScreen} />
      <HomeStack.Screen name="SpendingAnalytics" component={SpendingAnalyticsScreen} />
      <HomeStack.Screen name="Promotions" component={PromotionsScreen} />
      <HomeStack.Screen name="Rewards" component={RewardsScreen} />
    </HomeStack.Navigator>
  );
}

// ─── Wallet Stack ────────────────────────────────────────────────────────────
function WalletStackNavigator() {
  return (
    <WalletStack.Navigator screenOptions={stackScreenOptions}>
      <WalletStack.Screen name="WalletMain" component={WalletScreen} />
      <WalletStack.Screen name="SendMoney" component={SendMoneyScreen} />
      <WalletStack.Screen name="ReceiveMoney" component={ReceiveMoneyScreen} />
      <WalletStack.Screen name="QrPay" component={QrPayScreen} />
      <WalletStack.Screen name="ScanQr" component={ScanQrScreen} />
      <WalletStack.Screen name="BankTransfer" component={BankTransferScreen} />
    </WalletStack.Navigator>
  );
}

// ─── Services Stack ──────────────────────────────────────────────────────────
function ServicesStackNavigator() {
  return (
    <ServicesStack.Navigator screenOptions={stackScreenOptions}>
      <ServicesStack.Screen name="ServicesMain" component={ServicesScreen} />
      <ServicesStack.Screen name="BillPayments">
        {() => <PlaceholderScreen title="Bill Payments" emoji="🧾" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="AirtimeData">
        {() => <PlaceholderScreen title="Airtime & Data" emoji="📱" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="Electricity">
        {() => <PlaceholderScreen title="Electricity Payment" emoji="💡" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="Water">
        {() => <PlaceholderScreen title="Water Payment" emoji="💧" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="Internet">
        {() => <PlaceholderScreen title="Internet Payment" emoji="🌐" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="Tv">
        {() => <PlaceholderScreen title="TV Subscription" emoji="📺" />}
      </ServicesStack.Screen>
      <ServicesStack.Screen name="MerchantPayment">
        {() => <PlaceholderScreen title="Merchant Payment" emoji="🏪" />}
      </ServicesStack.Screen>
    </ServicesStack.Navigator>
  );
}

// ─── Transactions Stack ─────────────────────────────────────────────────────
function TransactionsStackNavigator() {
  return (
    <TransactionsStack.Navigator screenOptions={stackScreenOptions}>
      <TransactionsStack.Screen name="TransactionsMain" component={TransactionsScreen} />
      <TransactionsStack.Screen name="TransactionDetails" component={TransactionDetailsScreen} />
    </TransactionsStack.Navigator>
  );
}

// ─── Profile Stack ───────────────────────────────────────────────────────────
function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
      <ProfileStack.Screen name="PersonalInfo">
        {() => <PlaceholderScreen title="Personal Information" emoji="👤" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Security">
        {() => <PlaceholderScreen title="Security" emoji="🔒" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="ChangePassword">
        {() => <PlaceholderScreen title="Change Password" emoji="🔑" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Notifications">
        {() => <PlaceholderScreen title="Notifications" emoji="🔔" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Language">
        {() => <PlaceholderScreen title="Language" emoji="🌍" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Privacy">
        {() => <PlaceholderScreen title="Privacy" emoji="🛡️" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Help">
        {() => <PlaceholderScreen title="Help & FAQ" emoji="❓" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="About">
        {() => <PlaceholderScreen title="About" emoji="ℹ️" />}
      </ProfileStack.Screen>
      <ProfileStack.Screen name="Settings">
        {() => <PlaceholderScreen title="Settings" emoji="⚙️" />}
      </ProfileStack.Screen>
    </ProfileStack.Navigator>
  );
}

// ─── Tab Icon ────────────────────────────────────────────────────────────────
function TabIcon({ Icon, focused }: { Icon: any; focused: boolean }) {
  return (
    <View style={focused ? styles.activeTab : styles.inactiveTab}>
      <Icon size={22} color={focused ? Colors.tabActive : Colors.tabInactive} />
    </View>
  );
}

// ─── Main Tab Navigator ──────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarLabelStyle: styles.tabLabel,
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon Icon={Home} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Wallet"
        component={WalletStackNavigator}
        options={{
          tabBarLabel: 'Wallet',
          tabBarIcon: ({ focused }) => <TabIcon Icon={Wallet} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesStackNavigator}
        options={{
          tabBarLabel: 'Services',
          tabBarIcon: ({ focused }) => <TabIcon Icon={Grid3X3} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsStackNavigator}
        options={{
          tabBarLabel: 'History',
          tabBarIcon: ({ focused }) => <TabIcon Icon={ArrowLeftRight} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon Icon={User} focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root Navigator ──────────────────────────────────────────────────────────
export default function AppNavigator() {
  return <MainTabs />;
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    height: Platform.OS === 'ios' ? 85 : 65,
    ...Shadows.sm,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  activeTab: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inactiveTab: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});