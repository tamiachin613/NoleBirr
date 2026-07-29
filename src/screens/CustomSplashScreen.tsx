import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {

  // Logo animations
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.7);
  const logoFloat = useSharedValue(0);

  // Golden pulse animation
  const pulseScale = useSharedValue(0.8);
  const pulseOpacity = useSharedValue(0.6);

  // Loading dots animation
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  useEffect(() => {
    // Logo fade in and scale
    logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.quad) });
    logoScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.quad) });

    // Gentle floating effect
    logoFloat.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(8, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    // Golden pulse behind logo
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 1500, easing: Easing.out(Easing.quad) }),
        withTiming(0.8, { duration: 1500, easing: Easing.in(Easing.quad) })
      ),
      -1,
      true
    );

    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 1500, easing: Easing.out(Easing.quad) }),
        withTiming(0.4, { duration: 1500, easing: Easing.in(Easing.quad) })
      ),
      -1,
      true
    );

    // Loading dots animation
    dot1.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    dot2.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );

    dot3.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, []);

  // Animated styles
  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [
        { scale: logoScale.value },
        { translateY: logoFloat.value },
      ],
    };
  });

  const pulseAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
      opacity: pulseOpacity.value,
    };
  });

  const dot1Style = useAnimatedStyle(() => ({
    opacity: dot1.value,
    transform: [{ translateY: interpolate(dot1.value, [0, 1], [0, -8]) }],
  }));

  const dot2Style = useAnimatedStyle(() => ({
    opacity: dot2.value,
    transform: [{ translateY: interpolate(dot2.value, [0, 1], [0, -8]) }],
  }));

  const dot3Style = useAnimatedStyle(() => ({
    opacity: dot3.value,
    transform: [{ translateY: interpolate(dot3.value, [0, 1], [0, -8]) }],
  }));

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Golden pulse behind logo */}
        <Animated.View style={[styles.goldenPulse, pulseAnimatedStyle]} />

        {/* Logo */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <Image
            source={require('../../assets/Logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* App Name */}
        <Animated.Text style={[styles.appName, logoAnimatedStyle]}>
          NoleBirr Wallet
        </Animated.Text>

        {/* Slogan */}
        <Animated.Text style={[styles.slogan, logoAnimatedStyle]}>
          Fast • Secure • Ethiopian Digital Wallet
        </Animated.Text>

        {/* Loading Dots */}
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.dot, { backgroundColor: Colors.primary }, dot1Style]} />
          <Animated.View style={[styles.dot, { backgroundColor: Colors.gold }, dot2Style]} />
          <Animated.View style={[styles.dot, { backgroundColor: Colors.primary }, dot3Style]} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  goldenPulse: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 10,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.navy,
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  slogan: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: 48,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 6,
  },
});