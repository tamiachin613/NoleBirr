import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowUpRight, ArrowDownLeft, QrCode, ScanLine, Banknote, Bell, Eye, EyeOff, LogOut } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '../theme/colors';
import PremiumCard from '../components/PremiumCard';
import type { HomeStackParamList } from '../types';
import { getWallet, getTransactions, TransactionData } from '../services/walletApi';

type HomeNav = NativeStackNavigationProp<HomeStackParamList>;

const formatCurrency = (value: number) => `ብር ${value.toFixed(2)}`;

const services = [
  { icon: '📱', title: 'Airtime', screen: 'AirtimeData' as const, color: '#7C3AED' },
  { icon: '💡', title: 'Electricity', screen: 'Electricity' as const, color: '#FF9500' },
  { icon: '🌐', title: 'Internet', screen: 'Internet' as const, color: '#0DCAF0' },
  { icon: '📺', title: 'TV', screen: 'Tv' as const, color: '#DC3545' },
  { icon: '💧', title: 'Water', screen: 'Water' as const, color: '#2563EB' },
  { icon: '🏦', title: 'Bank', screen: 'BankTransfer' as const, color: '#00A651' },
];

const promotions = [
  { title: 'Send Money Bonus', desc: 'Get 5% cashback on transfers', color: '#E8F5E9' },
  { title: 'Airtime Offer', desc: 'Buy 100 ETB get 20 ETB free', color: '#F3E8FF' },
];

export default function HomeScreen() {
  const navigation = useNavigation<HomeNav>();
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState(0);
  const [showBalance, setShowBalance] = useState(true);
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const cardAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');

      const [walletRes, txnsRes] = await Promise.all([
        getWallet(),
        getTransactions({ limit: 5, sortOrder: 'desc' }),
      ]);

      if (walletRes.success && walletRes.data) {
        setBalance(walletRes.data.balance);
      }

      if (txnsRes.success && txnsRes.data) {
        setTransactions(txnsRes.data.transactions);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [fadeAnim]);

  const animateCard = useCallback(() => {
    Animated.sequence([
      Animated.timing(cardAnim, { toValue: 0.98, duration: 90, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(cardAnim, { toValue: 1, friction: 6, tension: 140, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, [cardAnim]);

  const statusText = useMemo(() => {
    if (balance > 15000) return 'Premium';
    if (balance > 10000) return 'Gold';
    return 'Standard';
  }, [balance]);

  const handleLogout = async () => {
    await logout();
  };

  const income = useMemo(() =>
    formatCurrency(transactions.filter(t => t.type === 'deposit' || t.type === 'transfer').reduce((s, t) => s + t.amount, 0)),
  [transactions]);

  const expenses = useMemo(() =>
    formatCurrency(transactions.filter(t => t.type === 'withdrawal').reduce((s, t) => s + t.amount, 0)),
  [transactions]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ marginTop: 12, color: Colors.textSecondary }}>Loading your wallet...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} colors={[Colors.primary]} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Image
                source={require('../../assets/Logo.jpg')}
                style={styles.avatar}
                resizeMode="cover"
              />
              <View>
                <Text style={styles.greeting}>Welcome back</Text>
                <Text style={styles.userName}>{user?.fullName || 'User'}</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.notifButton}
                onPress={() => navigation.navigate('Notifications')}
                accessibilityLabel="Notifications"
              >
                <Bell size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                accessibilityLabel="Logout"
              >
                <LogOut size={22} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => fetchData()}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Balance Card */}
          <Pressable onPress={animateCard}>
            <Animated.View style={{ transform: [{ scale: cardAnim }] }}>
              <LinearGradient colors={Colors.primaryGradient} style={styles.balanceCard}>
                <Image
                  source={require('../../assets/Logo.jpg')}
                  style={styles.balanceLogoBg}
                  resizeMode="contain"
                />
                <View style={styles.balanceHeader}>
                  <View>
                    <Text style={styles.balanceLabel}>Total Balance</Text>
                    <View style={styles.balanceRow}>
                      <Text style={styles.balanceValue}>
                        {showBalance ? formatCurrency(balance) : 'ብር ••••••'}
                      </Text>
                      <TouchableOpacity onPress={() => setShowBalance(!showBalance)}>
                        {showBalance ? <EyeOff size={20} color="rgba(255,255,255,0.7)" /> : <Eye size={20} color="rgba(255,255,255,0.7)" />}
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>● {statusText}</Text>
                  </View>
                </View>
                <View style={styles.balanceDivider} />
                <View style={styles.balanceFooter}>
                  <View>
                    <Text style={styles.cardLabel}>Card Holder</Text>
                    <Text style={styles.cardValue}>{user?.fullName || 'User'}</Text>
                  </View>
                  <View>
                    <Text style={styles.cardLabel}>Status</Text>
                    <Text style={[styles.cardValue, { color: '#4ADE80' }]}>Active</Text>
                  </View>
                </View>
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />
              </LinearGradient>
            </Animated.View>
          </Pressable>

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('SendMoney')}>
              <LinearGradient colors={['#00A651', '#008C42']} style={styles.actionIcon}>
                <ArrowUpRight size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionLabel}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('ReceiveMoney')}>
              <LinearGradient colors={['#FF9500', '#E08600']} style={styles.actionIcon}>
                <ArrowDownLeft size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionLabel}>Receive</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('QrPay')}>
              <LinearGradient colors={['#7C3AED', '#6D28D9']} style={styles.actionIcon}>
                <QrCode size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionLabel}>QR Pay</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('ScanQr')}>
              <LinearGradient colors={['#0DCAF0', '#0AA2C0']} style={styles.actionIcon}>
                <ScanLine size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionLabel}>Scan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('BankTransfer')}>
              <LinearGradient colors={['#DC3545', '#B02A37']} style={styles.actionIcon}>
                <Banknote size={24} color="#fff" />
              </LinearGradient>
              <Text style={styles.actionLabel}>Bank</Text>
            </TouchableOpacity>
          </View>

          {/* Spending Summary */}
          <Text style={styles.sectionTitle}>Spending Summary</Text>
          <View style={styles.statsRow}>
            <PremiumCard style={styles.statCard}>
              <Text style={styles.statIcon}>📈</Text>
              <Text style={styles.statLabel}>Income</Text>
              <Text style={[styles.statValue, { color: Colors.success }]}>{income}</Text>
            </PremiumCard>
            <PremiumCard style={styles.statCard}>
              <Text style={styles.statIcon}>📊</Text>
              <Text style={styles.statLabel}>Expenses</Text>
              <Text style={[styles.statValue, { color: Colors.danger }]}>{expenses}</Text>
            </PremiumCard>
          </View>

          {/* Services */}
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Services</Text>
            <TouchableOpacity onPress={() => navigation.getParent()?.navigate('Services' as any)}>
              <Text style={styles.sectionLink}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.servicesGrid}>
            {services.map((s) => (
              <TouchableOpacity
                key={s.title}
                style={styles.serviceCard}
                onPress={() => navigation.navigate(s.screen as any)}
              >
                <View style={[styles.serviceIcon, { backgroundColor: s.color + '15' }]}>
                  <Text style={{ fontSize: 24 }}>{s.icon}</Text>
                </View>
                <Text style={styles.serviceTitle}>{s.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Promotions */}
          <Text style={styles.sectionTitle}>Promotions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.promoScroll}>
            {promotions.map((p, i) => (
              <PremiumCard key={i} style={{ width: 200, marginRight: 12, padding: Spacing.lg, backgroundColor: p.color }} onPress={() => navigation.navigate('Promotions')}>
                <Text style={styles.promoTitle}>{p.title}</Text>
                <Text style={styles.promoDesc}>{p.desc}</Text>
              </PremiumCard>
            ))}
            <PremiumCard style={{ width: 200, marginRight: 12, padding: Spacing.lg, backgroundColor: '#FFF3CD' }} onPress={() => navigation.navigate('Rewards')}>
              <Text style={styles.promoTitle}>Rewards</Text>
              <Text style={styles.promoDesc}>Earn points with every transaction</Text>
            </PremiumCard>
          </ScrollView>

          {/* Recent Transactions */}
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.getParent()?.navigate('Transactions' as any)}>
              <Text style={styles.sectionLink}>View All</Text>
            </TouchableOpacity>
          </View>
          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>Send or receive money to get started</Text>
            </View>
          ) : (
            transactions.slice(0, 3).map((item) => (
              <TouchableOpacity
                key={item._id}
                style={styles.txnCard}
                onPress={() => navigation.navigate('TransactionDetails', { id: item.transactionId })}
              >
                <View style={styles.txnLeft}>
                  <LinearGradient
                    colors={item.type === 'deposit' || item.type === 'transfer' ? [Colors.success, Colors.primaryDark] : ['#F43F5E', '#DC2626']}
                    style={styles.txnIcon}
                  >
                    <Text style={styles.txnIconText}>
                      {item.type === 'deposit' || item.type === 'transfer' ? '↑' : '↓'}
                    </Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txnName}>{item.receiverName || item.senderName || item.type}</Text>
                    <Text style={styles.txnDetail}>{item.description || item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
                  </View>
                </View>
                <View style={styles.txnRight}>
                  <Text style={[styles.txnAmount, { color: item.type === 'deposit' || item.type === 'transfer' ? Colors.success : Colors.danger }]}>
                    {item.type === 'deposit' || item.type === 'transfer' ? '+' : '-'}{formatCurrency(item.amount)}
                  </Text>
                  <Text style={styles.txnTime}>{formatTime(item.createdAt)}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 48, height: 48, borderRadius: 24, ...Shadows.sm },
  greeting: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
  userName: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  notifButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.backgroundTertiary,
    justifyContent: 'center', alignItems: 'center', position: 'relative',
  },
  logoutButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.backgroundTertiary,
    justifyContent: 'center', alignItems: 'center',
  },
  errorBanner: {
    backgroundColor: Colors.dangerLight, padding: 12, borderRadius: Radius.md,
    marginBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  errorText: { color: Colors.danger, fontSize: 13, flex: 1 },
  retryText: { color: Colors.primary, fontSize: 13, fontWeight: '600', marginLeft: 12 },
  balanceCard: {
    borderRadius: Radius.xxl, padding: Spacing.xl, overflow: 'hidden', position: 'relative',
    ...Shadows.xl, marginBottom: Spacing.lg,
  },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 1 },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  balanceValue: { color: '#fff', fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  badgeText: { color: '#4ADE80', fontSize: 12, fontWeight: '600' },
  balanceDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: Spacing.lg, zIndex: 1 },
  balanceFooter: { flexDirection: 'row', justifyContent: 'space-between', zIndex: 1 },
  cardLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 4, fontWeight: '500' },
  cardValue: { color: '#fff', fontSize: 14, fontWeight: '600' },
  balanceLogoBg: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 200,
    height: 200,
    marginLeft: -100,
    marginTop: -100,
    opacity: 0.03,
    tintColor: '#ffffff',
  },
  decorCircle1: {
    position: 'absolute', top: -60, right: -40, width: 160, height: 160,
    borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle2: {
    position: 'absolute', bottom: -30, left: -30, width: 100, height: 100,
    borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.06)',
  },
  sectionTitle: {
    fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.md,
  },
  quickActions: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.xl, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: Spacing.sm,
  },
  actionBtn: { alignItems: 'center', minWidth: 56 },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: Colors.textPrimary },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: Spacing.sm },
  statCard: { flex: 1, padding: Spacing.lg },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statLabel: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '700' },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: Spacing.md, marginBottom: Spacing.md,
  },
  sectionLink: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  serviceCard: {
    width: '47%', backgroundColor: Colors.cardBackground, borderRadius: Radius.xl,
    padding: Spacing.lg, alignItems: 'center', ...Shadows.sm,
  },
  serviceIcon: { width: 52, height: 52, borderRadius: Radius.lg, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  serviceTitle: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  promoScroll: { marginBottom: Spacing.sm },
  promoTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  promoDesc: { fontSize: 12, color: Colors.textSecondary },
  txnCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.lg, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: 8,
  },
  txnLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  txnIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txnIconText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  txnName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  txnDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  txnRight: { alignItems: 'flex-end' },
  txnAmount: { fontSize: 14, fontWeight: '700' },
  txnTime: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.textSecondary },
  emptySubtext: { fontSize: 13, color: Colors.textTertiary, marginTop: 4 },
});