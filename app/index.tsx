// ============================================================
// Daily Fresh — Splash Screen & Entry Router
// ============================================================
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/appStore';
import { useCatalogueStore } from '../src/store/catalogueStore';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const { hasOnboarded, selectedApartmentId } = useAppStore();
  const { fetchAll } = useCatalogueStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const textAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Preload catalogue data in background
    fetchAll();

    // Start splash screen animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(textAnim, {
        toValue: 1,
        duration: 900,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after splash duration
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        if (!hasOnboarded || !selectedApartmentId) {
          router.replace('/onboarding');
        } else {
          router.replace('/(tabs)');
        }
      });
    }, 2200);

    return () => clearTimeout(timer);
  }, [hasOnboarded, selectedApartmentId]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Decorative background circle */}
      <View style={styles.circleBg} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo Badge */}
        <View style={styles.logoWrapper}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Brand Name & Tagline */}
        <Animated.View style={[styles.textBlock, { opacity: textAnim }]}>
          <Text style={styles.appName}>Daily Fresh</Text>
          <View style={styles.badgeRow}>
            <View style={styles.badgeDot} />
            <Text style={styles.tagline}>BEST QUALITY &amp; BEST PRICE</Text>
            <View style={styles.badgeDot} />
          </View>
          <Text style={styles.subTagline}>Fresh Groceries Delivered Daily</Text>
        </Animated.View>
      </Animated.View>

      {/* Bottom loading indicator / version */}
      <View style={styles.footer}>
        <View style={styles.loadingBar}>
          <Animated.View
            style={[
              styles.loadingProgress,
              {
                opacity: textAnim,
              },
            ]}
          />
        </View>
        <Text style={styles.footerText}>Community Grocery Delivery</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9BD38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBg: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: (width * 1.5) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    top: -width * 0.3,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoWrapper: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#FFFFFF',
    padding: 6,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 208,
    height: 208,
    borderRadius: 104,
  },
  textBlock: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 34,
    fontWeight: '900',
    color: '#1B5E20',
    letterSpacing: 1.2,
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B5E20',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  badgeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#F9BD38',
    marginHorizontal: 6,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  subTagline: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  loadingBar: {
    width: 140,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 10,
  },
  loadingProgress: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1B5E20',
    borderRadius: 2,
  },
  footerText: {
    fontSize: 12,
    color: '#4E342E',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
