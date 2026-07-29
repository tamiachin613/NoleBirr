import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ArrowUpRight, ArrowDownLeft, QrCode, ScanLine, Banknote, Check, Copy, Camera, ChevronRight } from 'lucide-react-native';
import { Colors, Radius, Shadows, Spacing } from '../theme/colors';
import PremiumCard from '../components/PremiumCard';
import type { HomeStackParamList } from '../types';
import { transfer, getTransactions, getTransactionById, receiveDemoPayment, TransactionData } from '../services/walletApi';

const formatCurrency = (value: number) => `ብር ${value.toFixed(2)}`;

export function SendMoneyScreen() {
  const navigation = useNavigation<any>();
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSend = async () => {
    try {
      setError('');
      setSuccess('');
      if (!recipientName) { setError('Please enter recipient name.'); return; }
      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum <= 0) { setError('Please enter a valid amount greater than 0.'); return; }
      setLoading(true);
      const result = await transfer({
        amount: amountNum,
        receiverPhone: recipientPhone || undefined,
        receiverName: recipientName,
        description: description || undefined,
      });
      if (result.success) {
        setSuccess(`Successfully sent ${formatCurrency(amountNum)} to ${recipientName}`);
        setTimeout(() => navigation.goBack(), 2000);
      } else { setError(result.message); }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Transfer failed.');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.formHeader}>
          <LinearGradient colors={['#00A651', '#008C42']} style={styles.formIcon}>
            <ArrowUpRight size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.formTitle}>Send Money</Text>
          <Text style={styles.formSubtitle}>Transfer funds instantly to anyone</Text>
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <View style={styles.successContainer}><Text style={styles.successText}>{success}</Text></View> : null}
        <Text style={styles.label}>Recipient Phone Number</Text>
        <TextInput style={styles.input} value={recipientPhone} onChangeText={setRecipientPhone} placeholder="0911 234 567" placeholderTextColor={Colors.textTertiary} keyboardType="phone-pad" />
        <Text style={styles.label}>Recipient Name *</Text>
        <TextInput style={styles.input} value={recipientName} onChangeText={setRecipientName} placeholder="Full name" placeholderTextColor={Colors.textTertiary} />
        <Text style={styles.label}>Amount (ETB) *</Text>
        <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="numeric" placeholderTextColor={Colors.textTertiary} />
        <Text style={styles.label}>Description (Optional)</Text>
        <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} placeholder="What's this for?" placeholderTextColor={Colors.textTertiary} multiline numberOfLines={3} />
        <TouchableOpacity style={[styles.primaryBtn, loading && styles.btnDisabled]} onPress={handleSend} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : (<>
            <ArrowUpRight size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>Send Now</Text>
          </>)}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ReceiveMoneyScreen() {
  const navigation = useNavigation<any>();
  const [copied, setCopied] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState<TransactionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoSuccess, setDemoSuccess] = useState('');

  const loadRecentReceived = async () => {
    try {
      const result = await getTransactions({ type: 'transfer', limit: 5, sortOrder: 'desc' });
      if (result.success && result.data) { setRecentTransactions(result.data.transactions); }
    } catch (err) { console.error('Error:', err); } finally { setLoading(false); }
  };

  useEffect(() => {
    loadRecentReceived();
  }, []);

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

  const handleReceiveDemo = async () => {
    setDemoLoading(true);
    setDemoSuccess('');
    try {
      const result = await receiveDemoPayment({ amount: 5000, description: 'Demo payment received' });
      if (result.success) {
        setDemoSuccess(`Demo payment of ${formatCurrency(5000)} received!`);
        loadRecentReceived();
        setTimeout(() => setDemoSuccess(''), 3000);
      } else {
        alert(result.message || 'Failed to receive demo payment');
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.formHeader}>
          <LinearGradient colors={['#FF9500', '#E08600']} style={styles.formIcon}>
            <ArrowDownLeft size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.formTitle}>Receive Money</Text>
          <Text style={styles.formSubtitle}>Share your wallet details to receive funds</Text>
        </View>

        {/* Demo Receive Button */}
        <TouchableOpacity
          style={[styles.demoReceiveBtn, demoLoading && styles.btnDisabled]}
          onPress={handleReceiveDemo}
          disabled={demoLoading}
        >
          {demoLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <ArrowDownLeft size={20} color="#fff" />
              <Text style={styles.demoReceiveBtnText}>Receive Demo Payment (5,000 ETB)</Text>
            </>
          )}
        </TouchableOpacity>

        {demoSuccess ? (
          <View style={styles.successContainer}>
            <Text style={styles.successText}>✓ {demoSuccess}</Text>
          </View>
        ) : null}

        <PremiumCard style={styles.qrPlaceholder}>
          <View style={styles.qrBox}>
            <QrCode size={120} color={Colors.primary} />
          </View>
          <Text style={styles.qrHint}>Scan this QR code to send payment</Text>
        </PremiumCard>
        <Text style={styles.label}>Your Wallet Address</Text>
        <View style={styles.addressRow}>
          <Text style={styles.addressValue}>Share your phone number with the sender</Text>
          <TouchableOpacity style={styles.copyBtn} onPress={() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? <Check size={18} color={Colors.success} /> : <Copy size={18} color={Colors.primary} />}
          </TouchableOpacity>
        </View>
        <Text style={styles.sectionTitle}>Recent Received</Text>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 20 }} />
        ) : recentTransactions.length === 0 ? (
          <Text style={styles.emptyText}>No received transactions yet</Text>
        ) : (
          recentTransactions.map((txn) => (
            <View key={txn._id} style={styles.receiveCard}>
              <View style={styles.receiveLeft}>
                <LinearGradient colors={[Colors.success, Colors.primaryDark]} style={styles.receiveIcon}>
                  <ArrowDownLeft size={18} color="#fff" />
                </LinearGradient>
                <View>
                  <Text style={styles.receiveName}>{txn.senderName || 'Transfer'}</Text>
                  <Text style={styles.receiveTime}>{formatTime(txn.createdAt)}</Text>
                </View>
              </View>
              <Text style={[styles.receiveAmount, { color: Colors.success }]}>+{formatCurrency(txn.amount)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function QrPayScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <View style={styles.formHeader}>
          <LinearGradient colors={['#7C3AED', '#6D28D9']} style={styles.formIcon}>
            <QrCode size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.formTitle}>QR Pay</Text>
          <Text style={styles.formSubtitle}>Pay by scanning a merchant QR code</Text>
        </View>
        <PremiumCard style={styles.qrPlaceholder}>
          <View style={styles.qrBox}><Camera size={80} color={Colors.primary} /></View>
          <Text style={styles.qrHint}>Point your camera at a QR code to pay</Text>
        </PremiumCard>
        <TouchableOpacity style={styles.primaryBtn}>
          <Camera size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Open Scanner</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScanQrScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <View style={styles.formHeader}>
          <LinearGradient colors={['#0DCAF0', '#0AA2C0']} style={styles.formIcon}>
            <ScanLine size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.formTitle}>Scan QR Code</Text>
          <Text style={styles.formSubtitle}>Scan any QR code to make payment</Text>
        </View>
        <PremiumCard style={styles.qrPlaceholder}>
          <View style={styles.qrBox}><ScanLine size={80} color={Colors.primary} /></View>
          <Text style={styles.qrHint}>Align QR code within the frame to scan</Text>
        </PremiumCard>
        <TouchableOpacity style={styles.primaryBtn}>
          <Camera size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Start Scanning</Text>
        </TouchableOpacity>
        <Text style={styles.sectionTitle}>Or Enter Code Manually</Text>
        <TextInput style={styles.input} placeholder="Enter wallet address or phone" placeholderTextColor={Colors.textTertiary} />
        <TouchableOpacity style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Look Up</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export function BankTransferScreen() {
  const navigation = useNavigation<any>();
  const banks = ['Commercial Bank of Ethiopia', 'Dashen Bank', 'Awash Bank', 'Cooperative Bank of Oromia', 'Amole', 'M-PESA Ethiopia'];
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <View style={styles.formHeader}>
          <LinearGradient colors={['#DC3545', '#B02A37']} style={styles.formIcon}>
            <Banknote size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.formTitle}>Bank Transfer</Text>
          <Text style={styles.formSubtitle}>Transfer to any Ethiopian bank account</Text>
        </View>
        <Text style={styles.label}>Select Bank</Text>
        {banks.map((bank, i) => (
          <TouchableOpacity key={i} style={styles.bankCard}>
            <View style={styles.bankIcon}><Text style={styles.bankInitial}>{bank[0]}</Text></View>
            <Text style={styles.bankName}>{bank}</Text>
            <ChevronRight size={20} color={Colors.textTertiary} />
          </TouchableOpacity>
        ))}
        <Text style={styles.label}>Account Number</Text>
        <TextInput style={styles.input} placeholder="Enter account number" placeholderTextColor={Colors.textTertiary} keyboardType="numeric" />
        <Text style={styles.label}>Amount (ETB)</Text>
        <TextInput style={styles.input} placeholder="0.00" placeholderTextColor={Colors.textTertiary} keyboardType="numeric" />
        <TouchableOpacity style={styles.primaryBtn}>
          <Banknote size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Transfer Now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const notifications = [
    { icon: '📩', title: 'Payment Received', desc: 'You received a payment', time: '2 min ago', read: false },
    { icon: '📤', title: 'Transfer Successful', desc: 'Your transfer was successful', time: '1 hour ago', read: false },
    { icon: '🎉', title: 'Reward Earned', desc: 'You earned 50 reward points', time: '3 hours ago', read: true },
    { icon: '💡', title: 'Bill Reminder', desc: 'Electric bill due in 3 days', time: '1 day ago', read: true },
  ];
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.notifHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
          <Text style={styles.screenTitle}>Notifications</Text>
        </View>
        {notifications.map((n, i) => (
          <TouchableOpacity key={i} style={[styles.notifCard, !n.read && styles.notifUnread]}>
            <Text style={styles.notifIcon}>{n.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.notifTitle}>{n.title}</Text>
              <Text style={styles.notifDesc}>{n.desc}</Text>
              <Text style={styles.notifTime}>{n.time}</Text>
            </View>
            {!n.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function TransactionDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<HomeStackParamList, 'TransactionDetails'>>();
  const txnId = route.params?.id;
  const [transaction, setTransaction] = useState<TransactionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadByTransactionId = async () => {
      try {
        if (!txnId) return;
        const result = await getTransactionById(txnId);
        if (result.success && result.data) { setTransaction(result.data); }
        else { setError(result.message || 'Transaction not found'); }
      } catch (err: any) { setError(err.message || 'Failed to load transaction'); }
      finally { setLoading(false); }
    };
    loadByTransactionId();
  }, [txnId]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return Colors.success;
      case 'pending': return Colors.warning;
      case 'failed': return Colors.danger;
      case 'cancelled': return Colors.textTertiary;
      default: return Colors.textSecondary;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'deposit': return 'Deposit';
      case 'withdrawal': return 'Withdrawal';
      case 'transfer': return 'Transfer';
      case 'refund': return 'Refund';
      default: return type;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={{ color: Colors.danger, textAlign: 'center' }}>{error}</Text>
          </View>
        ) : transaction ? (
          <>
            {/* Printable Receipt Card */}
            <View style={styles.receiptOuter}>
              {/* Dashed border wrapper for receipt feel */}
              <View style={styles.receiptBorder}>

                {/* Receipt Header */}
                <View style={styles.receiptHeader}>
                  <Image
                    source={require('../../assets/Logo.jpg')}
                    style={styles.receiptLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.receiptTitle}>NoleBirr</Text>
                  <Text style={styles.receiptSubtitle}>Transaction Receipt</Text>
                </View>

                {/* Perforation line */}
                <View style={styles.receiptPerf} />

                {/* Amount */}
                <View style={styles.receiptAmountBox}>
                  <Text style={styles.receiptAmountLabel}>Amount</Text>
                  <Text style={styles.receiptAmount}>{formatCurrency(transaction.amount)}</Text>
                </View>

                {/* Status Stamp */}
                <View style={styles.receiptStampRow}>
                  <View style={[styles.receiptStamp, { borderColor: getStatusColor(transaction.status) }]}>
                    <Text style={[styles.receiptStampText, { color: getStatusColor(transaction.status) }]}>
                      {transaction.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Perforation line */}
                <View style={styles.receiptPerf} />

                {/* Details */}
                <View style={styles.receiptSection}>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Type</Text>
                    <Text style={styles.receiptFieldValue}>{getTypeLabel(transaction.type)}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Transaction ID</Text>
                    <Text style={styles.receiptFieldValueMono}>{transaction.transactionId}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Reference</Text>
                    <Text style={styles.receiptFieldValueMono}>{transaction.reference}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Description</Text>
                    <Text style={styles.receiptFieldValue}>{transaction.description || '—'}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Sender</Text>
                    <Text style={styles.receiptFieldValue}>{transaction.senderName || 'You'}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Receiver</Text>
                    <Text style={styles.receiptFieldValue}>{transaction.receiverName || '—'}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Balance Before</Text>
                    <Text style={styles.receiptFieldValue}>{formatCurrency(transaction.balanceBefore)}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Balance After</Text>
                    <Text style={styles.receiptFieldValue}>{formatCurrency(transaction.balanceAfter)}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Fee</Text>
                    <Text style={styles.receiptFieldValue}>{formatCurrency(transaction.fee)}</Text>
                  </View>
                  <View style={styles.receiptField}>
                    <Text style={styles.receiptFieldLabel}>Date</Text>
                    <Text style={styles.receiptFieldValue}>{formatDate(transaction.createdAt)}</Text>
                  </View>
                  <View style={[styles.receiptField, { borderBottomWidth: 0 }]}>
                    <Text style={styles.receiptFieldLabel}>Time</Text>
                    <Text style={styles.receiptFieldValue}>{formatTime(transaction.createdAt)}</Text>
                  </View>
                </View>

                {/* Perforation line */}
                <View style={styles.receiptPerf} />

                {/* Footer */}
                <View style={styles.receiptFooter}>
                  <Text style={styles.receiptFooterText}>Thank you for using NoleBirr</Text>
                  <Text style={styles.receiptFooterSub}>This is a computer-generated receipt</Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <Text style={{ textAlign: 'center', color: Colors.textSecondary, marginTop: 40 }}>Transaction not found</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function SpendingAnalyticsScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.screenTitle}>Spending Analytics</Text>
        <View style={styles.statsRow}>
          <PremiumCard style={styles.statCard}>
            <Text style={styles.statIcon}>📈</Text>
            <Text style={styles.statLabel}>Total Income</Text>
            <Text style={[styles.statValue, { color: Colors.success }]}>ብር 0.00</Text>
          </PremiumCard>
          <PremiumCard style={styles.statCard}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statLabel}>Total Spent</Text>
            <Text style={[styles.statValue, { color: Colors.danger }]}>ብር 0.00</Text>
          </PremiumCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function PromotionsScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.screenTitle}>Promotions</Text>
        {[
          { title: 'Send Money Bonus', desc: 'Get 5% cashback on all transfers this month', color: '#E8F5E9', tag: 'Active' },
          { title: 'Airtime Offer', desc: 'Buy 100 ETB get 20 ETB free', color: '#F3E8FF', tag: 'Limited' },
          { title: 'Refer & Earn', desc: 'Invite friends and earn 50 ETB each', color: '#D1F2EB', tag: 'Active' },
        ].map((p, i) => (
          <PremiumCard key={i} style={{ marginBottom: 12, backgroundColor: p.color }}>
            <View style={styles.promoTags}><Text style={styles.promoTag}>{p.tag}</Text></View>
            <Text style={styles.promoTitle}>{p.title}</Text>
            <Text style={styles.promoDesc}>{p.desc}</Text>
          </PremiumCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function RewardsScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.backBtn}>← Back</Text></TouchableOpacity>
        <Text style={styles.screenTitle}>Rewards</Text>
        <LinearGradient colors={['#FF9500', '#E08600']} style={styles.rewardsCard}>
          <Text style={styles.rewardsLabel}>Your Points</Text>
          <Text style={styles.rewardsPoints}>0</Text>
          <Text style={styles.rewardsHint}>Earn more points with every transaction</Text>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  backBtn: { fontSize: 16, fontWeight: '600', color: Colors.primary, marginBottom: Spacing.lg, marginTop: Spacing.sm },
  screenTitle: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.lg, marginTop: Spacing.sm },
  formHeader: { alignItems: 'center', marginBottom: Spacing.xl },
  formIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  formTitle: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  formSubtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 4, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6, marginTop: Spacing.md },
  input: {
    backgroundColor: Colors.inputBackground, borderColor: Colors.inputBorder, borderWidth: 1,
    borderRadius: Radius.lg, paddingHorizontal: 16, paddingVertical: 14, color: Colors.textPrimary,
    marginBottom: 12, fontSize: 15,
  },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primary, borderRadius: Radius.lg, paddingVertical: 16, marginTop: Spacing.sm, ...Shadows.md,
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.secondary, borderRadius: Radius.lg, paddingVertical: 14, marginTop: 8,
  },
  secondaryBtnText: { color: Colors.primary, fontSize: 15, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.lg },
  errorText: { color: Colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 16, backgroundColor: Colors.dangerLight, padding: 12, borderRadius: Radius.md },
  successContainer: { backgroundColor: Colors.successLight, padding: 16, borderRadius: Radius.md, marginBottom: 16, borderWidth: 1, borderColor: Colors.success },
  successText: { color: Colors.success, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  qrPlaceholder: { alignItems: 'center', padding: Spacing.xxl, marginBottom: Spacing.lg },
  qrBox: { width: 180, height: 180, borderRadius: Radius.lg, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  qrHint: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  addressRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBackground,
    borderRadius: Radius.lg, padding: Spacing.lg, ...Shadows.sm, gap: 12,
  },
  addressValue: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, flex: 1, letterSpacing: 1 },
  copyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 20 },
  demoReceiveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.success, borderRadius: Radius.lg, paddingVertical: 16, marginBottom: Spacing.md, ...Shadows.md,
  },
  demoReceiveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  receiveCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.lg, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: 8,
  },
  receiveLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  receiveIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  receiveName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  receiveTime: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  receiveAmount: { fontSize: 16, fontWeight: '700' },
  bankCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBackground,
    borderRadius: Radius.lg, padding: Spacing.lg, ...Shadows.sm, marginBottom: 8, gap: 12,
  },
  bankIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.backgroundTertiary, justifyContent: 'center', alignItems: 'center' },
  bankInitial: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  bankName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, flex: 1 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg, marginTop: Spacing.sm },
  notifCard: {
    flexDirection: 'row', backgroundColor: Colors.cardBackground, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadows.sm, marginBottom: 8, gap: 12, alignItems: 'flex-start',
  },
  notifUnread: { borderLeftWidth: 3, borderLeftColor: Colors.primary },
  notifIcon: { fontSize: 24 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  notifDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  notifTime: { fontSize: 11, color: Colors.textTertiary, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 6 },
  errorContainer: { padding: 20, alignItems: 'center' },
  detailHeader: { alignItems: 'center', marginBottom: Spacing.xl },
  detailIcon: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  detailIconText: { color: '#fff', fontSize: 28, fontWeight: '700' },
  detailAmount: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary },
  detailStatus: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  detailCard: { marginBottom: Spacing.lg },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  detailLabel: { fontSize: 13, color: Colors.textSecondary },
  detailValue: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: Spacing.lg },
  statCard: { flex: 1, padding: Spacing.lg },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statLabel: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '700' },
  promoTags: { flexDirection: 'row', marginBottom: 8 },
  promoTag: { fontSize: 11, fontWeight: '600', color: Colors.primary, backgroundColor: Colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  promoTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  promoDesc: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.md },
  rewardsCard: { borderRadius: Radius.xxl, padding: Spacing.xl, marginBottom: Spacing.lg },
  rewardsLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  rewardsPoints: { color: '#fff', fontSize: 40, fontWeight: '800', marginTop: 8 },
  rewardsHint: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 8 },
  // Printable Receipt Styles
  receiptOuter: { marginBottom: Spacing.lg },
  receiptBorder: {
    backgroundColor: '#fff',
    borderRadius: Radius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderStyle: 'dashed',
  },
  receiptHeader: { alignItems: 'center', marginBottom: Spacing.md },
  receiptLogo: { width: 56, height: 56, borderRadius: 28, marginBottom: Spacing.sm },
  receiptTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  receiptSubtitle: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginTop: 2, letterSpacing: 1, textTransform: 'uppercase' },
  receiptPerf: {
    height: 1,
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    borderStyle: 'dashed',
    marginVertical: Spacing.md,
  },
  receiptAmountBox: { alignItems: 'center', paddingVertical: Spacing.md },
  receiptAmountLabel: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  receiptAmount: { fontSize: 32, fontWeight: '800', color: Colors.textPrimary },
  receiptStampRow: { alignItems: 'center', marginVertical: Spacing.sm },
  receiptStamp: {
    borderWidth: 2,
    borderRadius: Radius.md,
    paddingHorizontal: 20,
    paddingVertical: 6,
    transform: [{ rotate: '-5deg' }],
  },
  receiptStampText: { fontSize: 14, fontWeight: '800', letterSpacing: 2 },
  receiptSection: { paddingVertical: Spacing.sm },
  receiptField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  receiptFieldLabel: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, flex: 0.4 },
  receiptFieldValue: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, flex: 0.6, textAlign: 'right' },
  receiptFieldValueMono: { fontSize: 11, fontWeight: '600', color: Colors.textPrimary, flex: 0.6, textAlign: 'right', fontFamily: 'monospace' },
  receiptFooter: { alignItems: 'center', marginTop: Spacing.sm },
  receiptFooterText: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 2 },
  receiptFooterSub: { fontSize: 10, fontWeight: '500', color: Colors.textTertiary },
});