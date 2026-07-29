import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ArrowUpRight, ArrowDownLeft, Search, Filter } from 'lucide-react-native';
import { Colors, Radius, Shadows, Spacing } from '../theme/colors';
import { getTransactions, TransactionData } from '../services/walletApi';

const formatCurrency = (value: number) => `ብር ${value.toFixed(2)}`;

export default function TransactionsScreen() {
  const navigation = useNavigation<any>();
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchTransactions = useCallback(async (isRefresh = false, searchTerm = search) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        setPage(1);
      } else if (!isRefresh && page === 1) {
        setLoading(true);
      }
      setError('');

      const result = await getTransactions({
        page: isRefresh ? 1 : page,
        limit: 20,
        sortOrder: 'desc',
        search: searchTerm || undefined,
      });

      if (result.success && result.data) {
        const { transactions: txns, pagination } = result.data;
        if (isRefresh) {
          setTransactions(txns);
        } else {
          setTransactions(prev => [...prev, ...txns]);
        }
        setHasMore(pagination.hasNext);
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [page, search]);

  useFocusEffect(
    useCallback(() => {
      fetchTransactions(true);
    }, [fetchTransactions])
  );

  const handleLoadMore = () => {
    if (hasMore && !loading && !loadingMore && !refreshing) {
      setPage(p => p + 1);
    }
  };

  useEffect(() => {
    if (page > 1) {
      fetchTransactions(false);
    }
  }, [page]);

  const handleSearch = () => {
    fetchTransactions(true, search);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return { bg: [Colors.success, Colors.primaryDark], icon: '↑' };
      case 'withdrawal': return { bg: ['#F43F5E', '#DC2626'], icon: '↓' };
      case 'transfer': return { bg: [Colors.success, Colors.primaryDark], icon: '↗' };
      case 'refund': return { bg: [Colors.info, '#0D6EFD'], icon: '↺' };
      default: return { bg: [Colors.primary, Colors.primaryDark], icon: '•' };
    }
  };

  const renderTransaction = ({ item }: { item: TransactionData }) => {
    const icon = getTransactionIcon(item.type);
    const isIncome = item.type === 'deposit' || item.type === 'transfer';
    const name = item.receiverName || item.senderName || item.type;

    return (
      <TouchableOpacity
        style={styles.txnCard}
        onPress={() => navigation.navigate('TransactionDetails', { id: item.transactionId })}
      >
        <View style={styles.txnLeft}>
          <LinearGradient colors={icon.bg as any} style={styles.txnIcon}>
            <Text style={styles.txnIconText}>{icon.icon}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={styles.txnName}>{name}</Text>
            <Text style={styles.txnType}>{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</Text>
            <Text style={styles.txnDate}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
        <View style={styles.txnRight}>
          <Text style={[styles.txnAmount, { color: isIncome ? Colors.success : Colors.danger }]}>
            {isIncome ? '+' : '-'}{formatCurrency(item.amount)}
          </Text>
          <Text style={styles.txnTime}>{formatTime(item.createdAt)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'completed' ? Colors.successLight : Colors.warningLight }]}>
            <Text style={[styles.statusText, { color: item.status === 'completed' ? Colors.success : Colors.warning }]}>
              {item.status}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing && transactions.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Transactions</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={{ marginTop: 12, color: Colors.textSecondary }}>Loading transactions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <Filter size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions"
            placeholderTextColor={Colors.textTertiary}
            onSubmitEditing={handleSearch}
          />
        </View>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => fetchTransactions(true)}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item._id}
        renderItem={renderTransaction}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchTransactions(true)} colors={[Colors.primary]} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No transactions found</Text>
              <Text style={styles.emptySubtext}>Send or receive money to see your transaction history</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          loadingMore ? <ActivityIndicator color={Colors.primary} style={{ marginVertical: 16 }} /> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary },
  filterBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.backgroundTertiary,
    justifyContent: 'center', alignItems: 'center',
  },
  searchContainer: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.inputBackground,
    borderColor: Colors.inputBorder, borderWidth: 1, borderRadius: Radius.lg,
    paddingHorizontal: 16, paddingVertical: 12, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary, height: 40 },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  txnCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.lg, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: 8,
  },
  txnLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  txnIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txnIconText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  txnName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  txnType: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  txnDate: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  txnRight: { alignItems: 'flex-end' },
  txnAmount: { fontSize: 14, fontWeight: '700' },
  txnTime: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  statusBadge: {
    backgroundColor: Colors.successLight, borderRadius: Radius.full,
    paddingHorizontal: 8, paddingVertical: 2, marginTop: 4,
  },
  statusText: { fontSize: 10, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.textSecondary },
  emptySubtext: { fontSize: 13, color: Colors.textTertiary, marginTop: 4, textAlign: 'center' },
  errorContainer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.dangerLight, marginHorizontal: Spacing.lg, marginVertical: Spacing.md,
    padding: 12, borderRadius: Radius.md,
  },
  errorText: { color: Colors.danger, fontSize: 13, flex: 1 },
  retryText: { color: Colors.primary, fontSize: 13, fontWeight: '600', marginLeft: 12 },
});