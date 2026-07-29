import React, { useState, useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ArrowUpRight, ArrowDownLeft, QrCode, ScanLine, Banknote, Eye, EyeOff, Copy, Check } from 'lucide-react-native';
import { Colors, Radius, Shadows, Spacing } from '../theme/colors';
import PremiumCard from '../components/PremiumCard';
import { getWallet, getTransactions, TransactionData } from '../services/walletApi';

const formatCurrency = (value: number) => `ብር ${value.toFixed(2)}`;

export default function WalletScreen() {
  const navigation = useNavigation<any>();
  const [balance, setBalance] = useState(0);
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [recentTxns, setRecentTxns] = useState<TransactionData[]>([]);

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
        setRecentTxns(txnsRes.data.transactions);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load wallet data');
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

  const copyAddress = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
          <Text style={{ marginTop: 12, color: Colors.textSecondary }}>Loading wallet...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} colors={[Colors.primary]} />
        }
      >
        <Text style={styles.screenTitle}>Wallet</Text>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => fetchData()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <LinearGradient colors={Colors.primaryGradient} style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <TouchableOpacity onPress={() => setShowBalance(!showBalance)}>
              {showBalance ? <EyeOff size={20} color="rgba(255,255,255,0.7)" /> : <Eye size={20} color="rgba(255,255,255,0.7)" />}
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceValue}>
            {showBalance ? formatCurrency(balance) : 'ብር ••••••'}
          </Text>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceFooter}>
            <View>
              <Text style={styles.cardLabel}>Account</Text>
              <Text style={styles.cardValue}>Nole Wallet</Text>
            </View>
            <View>
              <Text style={styles.cardLabel}>Status</Text>
              <Text style={[styles.cardValue, { color: '#4ADE80' }]}>Active</Text>
            </View>
          </View>
        </LinearGradient>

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

        <PremiumCard style={styles.addressCard}>
          <Text style={styles.addressTitle}>Your Wallet Address</Text>
          <View style={styles.addressRow}>
            <Text style={styles.addressValue}>Share your phone number</Text>
            <TouchableOpacity onPress={copyAddress} style={styles.copyBtn}>
              {copied ? <Check size={18} color={Colors.success} /> : <Copy size={18} color={Colors.primary} />}
            </TouchableOpacity>
          </View>
        </PremiumCard>

        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {recentTxns.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>Send or receive money to get started</Text>
          </View>
        ) : (
          recentTxns.map((item) => (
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  screenTitle: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.lg, marginTop: Spacing.sm },
  errorBanner: {
    backgroundColor: Colors.dangerLight, padding: 12, borderRadius: Radius.md,
    marginBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  errorText: { color: Colors.danger, fontSize: 13, flex: 1 },
  retryText: { color: Colors.primary, fontSize: 13, fontWeight: '600', marginLeft: 12 },
  balanceCard: {
    borderRadius: Radius.xxl, padding: Spacing.xl, overflow: 'hidden',
    ...Shadows.xl, marginBottom: Spacing.lg,
  },
  balanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  balanceValue: { color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 12, letterSpacing: -0.5 },
  balanceDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: Spacing.lg },
  balanceFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  cardLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 4, fontWeight: '500' },
  cardValue: { color: '#fff', fontSize: 14, fontWeight: '600' },
  quickActions: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.xl, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: Spacing.sm,
  },
  actionBtn: { alignItems: 'center', minWidth: 56 },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: Colors.textPrimary },
  addressCard: { marginBottom: Spacing.lg },
  addressTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  addressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addressValue: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, letterSpacing: 1 },
  copyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.sm },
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