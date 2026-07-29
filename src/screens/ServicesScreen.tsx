import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ChevronRight, Smartphone, Zap, Globe, Tv, Droplets, Building2, Banknote, CreditCard } from 'lucide-react-native';
import { Colors, Radius, Shadows, Spacing } from '../theme/colors';
import type { ServicesStackParamList } from '../types';

type ServicesNav = any;

const serviceCategories = [
  {
    title: 'Mobile Services',
    icon: <Smartphone size={24} color="#7C3AED" />,
    color: '#F3E8FF',
    services: [
      { name: 'Airtime', desc: 'Buy airtime for any network', screen: 'AirtimeData' as const },
      { name: 'Data Bundle', desc: 'Purchase data packages', screen: 'AirtimeData' as const },
    ],
  },
  {
    title: 'Utilities',
    icon: <Zap size={24} color="#FF9500" />,
    color: '#FFF3CD',
    services: [
      { name: 'Electricity', desc: 'Pay electric bills', screen: 'Electricity' as const },
      { name: 'Water', desc: 'Water utility payment', screen: 'Water' as const },
    ],
  },
  {
    title: 'Connectivity',
    icon: <Globe size={24} color="#0DCAF0" />,
    color: '#D1F2EB',
    services: [
      { name: 'Internet', desc: 'Broadband & WiFi', screen: 'Internet' as const },
      { name: 'TV Subscription', desc: 'DStv, Zuku, etc.', screen: 'Tv' as const },
    ],
  },
  {
    title: 'Financial',
    icon: <Banknote size={24} color="#00A651" />,
    color: '#E8F5E9',
    services: [
      { name: 'Bank Transfer', desc: 'Send to any bank', screen: 'AirtimeData' as const },
      { name: 'Merchant Pay', desc: 'Pay merchants', screen: 'AirtimeData' as const },
    ],
  },
];

const quickServices = [
  { name: 'Telebirr', icon: '📱', color: '#E8F5E9' },
  { name: 'CBE', icon: '🏦', color: '#D1F2EB' },
  { name: 'Dashen', icon: '🏛️', color: '#FFF3CD' },
  { name: 'Awash', icon: '🏧', color: '#F3E8FF' },
  { name: 'Amole', icon: '💳', color: '#FCE4EC' },
  { name: 'M-PESA', icon: '📲', color: '#E8F5E9' },
  { name: 'EEU', icon: '💡', color: '#FFF3CD' },
  { name: 'Ethio Tel', icon: '📞', color: '#D1F2EB' },
];

export default function ServicesScreen() {
  const navigation = useNavigation<ServicesNav>();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.screenTitle}>Services</Text>

        <Text style={styles.sectionTitle}>Quick Access</Text>
        <View style={styles.quickGrid}>
          {quickServices.map((s, i) => (
            <TouchableOpacity key={i} style={[styles.quickItem, { backgroundColor: s.color }]}>
              <Text style={styles.quickIcon}>{s.icon}</Text>
              <Text style={styles.quickName}>{s.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {serviceCategories.map((cat, i) => (
          <View key={i} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <View style={[styles.categoryIconBg, { backgroundColor: cat.color }]}>
                {cat.icon}
              </View>
              <Text style={styles.categoryTitle}>{cat.title}</Text>
            </View>
            {cat.services.map((svc, j) => (
              <TouchableOpacity key={j} style={styles.serviceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{svc.name}</Text>
                  <Text style={styles.serviceDesc}>{svc.desc}</Text>
                </View>
                <ChevronRight size={20} color={Colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  screenTitle: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.lg, marginTop: Spacing.sm },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: Spacing.md, marginTop: Spacing.sm },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.lg },
  quickItem: {
    width: '23%', aspectRatio: 1, borderRadius: Radius.xl, justifyContent: 'center',
    alignItems: 'center', padding: Spacing.sm,
  },
  quickIcon: { fontSize: 24, marginBottom: 4 },
  quickName: { fontSize: 10, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  categorySection: { marginBottom: Spacing.lg },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing.md },
  categoryIconBg: { width: 36, height: 36, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center' },
  categoryTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  serviceRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.cardBackground,
    borderRadius: Radius.lg, padding: Spacing.lg, ...Shadows.sm, marginBottom: 8,
  },
  serviceName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  serviceDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});