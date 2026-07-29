import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  User, Shield, Key, Bell, Globe, Lock, HelpCircle, Info,
  LogOut, ChevronRight, Settings, Star,
  Verified
} from 'lucide-react-native';
import { Colors, Radius, Shadows, Spacing } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

type ProfileNav = any;

const menuSections = [
  {
    title: 'Account',
    items: [
      { icon: <User size={20} color={Colors.primary} />, label: 'Personal Information', screen: 'PersonalInfo' },
      { icon: <Shield size={20} color={Colors.primary} />, label: 'Security', screen: 'Security' },
      { icon: <Key size={20} color={Colors.primary} />, label: 'Change Password', screen: 'ChangePassword' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: <Bell size={20} color={Colors.primary} />, label: 'Notifications', screen: 'Notifications' },
      { icon: <Globe size={20} color={Colors.primary} />, label: 'Language', screen: 'Language' },
      { icon: <Lock size={20} color={Colors.primary} />, label: 'Privacy', screen: 'Privacy' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: <HelpCircle size={20} color={Colors.primary} />, label: 'Help & FAQ', screen: 'Help' },
      { icon: <Info size={20} color={Colors.primary} />, label: 'About', screen: 'About' },
    ],
  },
];

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileNav>();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: logout,
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <LinearGradient colors={Colors.primaryGradient} style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{user?.fullName?.[0] || 'N'}</Text>
          </LinearGradient>
          <Text style={styles.profileName}>{user?.fullName || 'User'}</Text>
          <Text style={styles.profileEmail}>{user?.email || 'user@example.com'}</Text>
          <View style={styles.profileBadge}>
            <Verified size={14} color="#0850f9" />
            <Text style={styles.profileBadgeText}>Verified</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section, si) => (
          <View key={si} style={styles.menuSection}>
            <Text style={styles.menuSectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[styles.menuItem, ii < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={() => navigation.navigate(item.screen)}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIcon}>{item.icon}</View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Settings */}
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
        >
          <Settings size={20} color={Colors.textPrimary} />
          <Text style={styles.settingsBtnText}>App Settings</Text>
          <ChevronRight size={18} color={Colors.textTertiary} />
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: 24 },
  profileHeader: { alignItems: 'center', paddingVertical: Spacing.xl },
  profileAvatar: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center', ...Shadows.lg, marginBottom: Spacing.md },
  profileAvatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  profileName: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  profileEmail: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  profileBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, backgroundColor: '#FFF3CD', paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full },
  profileBadgeText: { fontSize: 12, fontWeight: '600', color: '#FF9500' },
  menuSection: { marginBottom: Spacing.lg },
  menuSectionTitle: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm },
  menuCard: { backgroundColor: Colors.cardBackground, borderRadius: Radius.xl, ...Shadows.sm, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.divider },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIcon: { width: 36, height: 36, borderRadius: Radius.md, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  settingsBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.cardBackground, borderRadius: Radius.xl, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: Spacing.md,
  },
  settingsBtnText: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary, flex: 1, marginLeft: 12 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.cardBackground, borderRadius: Radius.xl, padding: Spacing.lg,
    ...Shadows.sm, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.dangerLight,
  },
  logoutText: { fontSize: 16, fontWeight: '700', color: Colors.danger },
  versionText: { fontSize: 12, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.md },
});