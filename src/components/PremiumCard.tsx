import React, { useRef, useCallback } from 'react';
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '../theme/colors';

interface PremiumCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  padding?: number;
}

export default function PremiumCard({ children, style, onPress, padding = Spacing.lg }: PremiumCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    if (onPress) {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        friction: 8,
        tension: 160,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [onPress, scaleAnim]);

  const handlePressOut = useCallback(() => {
    if (onPress) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 140,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [onPress, scaleAnim]);

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <Container
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={onPress ? 0.95 : 1}
        style={[styles.card, { padding }, style]}
      >
        {children}
      </Container>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    ...Shadows.md,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
        cursor: 'pointer' as any,
      },
    }),
  },
});