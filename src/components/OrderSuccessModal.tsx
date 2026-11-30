// ============================================================
// Daily Fresh — Instamart-Style Order Placed Confetti Modal
// ============================================================
import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing } from '../constants/theme';
import { formatPrice } from '../utils/format';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const CONFETTI_COLORS = [
  '#F9BD38', // Brand Amber Gold
  '#2E7D32', // Brand Forest Green
  '#FF6F00', // Warm Orange
  '#4CAF50', // Leaf Green
  '#EC4899', // Berry Pink
  '#0EA5E9', // Sky Blue
  '#A855F7', // Purple
];

const CONFETTI_COUNT = 48;

interface ConfettiPieceConfig {
  id: number;
  startX: number;
  driftX: number;
  endY: number;
  size: number;
  isCircle: boolean;
  color: string;
  delay: number;
  duration: number;
  rotations: number;
}

interface OrderSuccessModalProps {
  visible: boolean;
  orderId: string;
  villaNumber: string;
  totalPaise: number;
  savingsPaise: number;
  paymentLabel?: string;
  hasWhatsApp?: boolean;
  onSendWhatsApp?: () => void;
  onViewOrders: () => void;
  onContinueShopping: () => void;
}

export function OrderSuccessModal({
  visible,
  orderId,
  villaNumber,
  totalPaise,
  savingsPaise,
  paymentLabel = 'Cash on Delivery',
  hasWhatsApp,
  onSendWhatsApp,
  onViewOrders,
  onContinueShopping,
}: OrderSuccessModalProps) {
  const checkScale = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0.8)).current;
  const cardSlide = useRef(new Animated.Value(40)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const savingsScale = useRef(new Animated.Value(0.85)).current;

  const confettiConfigs = useMemo<ConfettiPieceConfig[]>(() => {
    return Array.from({ length: CONFETTI_COUNT }).map((_, i) => ({
      id: i,
      startX: Math.random() * SCREEN_W,
      driftX: (Math.random() - 0.5) * 140,
      endY: SCREEN_H * (0.65 + Math.random() * 0.4),
      size: 7 + Math.random() * 7,
      isCircle: i % 3 === 0,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.random() * 450,
      duration: 1800 + Math.random() * 1100,
      rotations: 2 + Math.floor(Math.random() * 4),
    }));
  }, []);

  const confettiAnims = useRef(
    confettiConfigs.map(() => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    if (!visible) return;

    // Reset values
    checkScale.setValue(0);
    ringScale.setValue(0.6);
    ringOpacity.setValue(0.9);
    cardSlide.setValue(40);
    cardOpacity.setValue(0);
    savingsScale.setValue(0.85);
    confettiAnims.forEach((a) => a.setValue(0));

    // 1. Bouncing checkmark & ripple ring
    Animated.parallel([
      Animated.spring(checkScale, {
        toValue: 1,
        tension: 55,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(ringScale, {
        toValue: 1.7,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(ringOpacity, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 450,
        delay: 150,
        useNativeDriver: true,
      }),
      Animated.spring(cardSlide, {
        toValue: 0,
        tension: 50,
        friction: 7,
        delay: 150,
        useNativeDriver: true,
      }),
      Animated.spring(savingsScale, {
        toValue: 1,
        tension: 45,
        friction: 5,
        delay: 320,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Confetti shower
    Animated.stagger(
      18,
      confettiAnims.map((anim, idx) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: confettiConfigs[idx].duration,
          delay: confettiConfigs[idx].delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        {/* Confetti Layer */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {confettiConfigs.map((cfg, idx) => {
            const anim = confettiAnims[idx];
            const translateY = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-30, cfg.endY],
            });
            const translateX = anim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [cfg.startX, cfg.startX + cfg.driftX * 0.5, cfg.startX + cfg.driftX],
            });
            const rotate = anim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', `${cfg.rotations * 360}deg`],
            });
            const opacity = anim.interpolate({
              inputRange: [0, 0.1, 0.8, 1],
              outputRange: [0, 1, 1, 0],
            });

            return (
              <Animated.View
                key={cfg.id}
                style={{
                  position: 'absolute',
                  width: cfg.size,
                  height: cfg.isCircle ? cfg.size : cfg.size * 1.6,
                  borderRadius: cfg.isCircle ? cfg.size / 2 : 2,
                  backgroundColor: cfg.color,
                  opacity,
                  transform: [{ translateX }, { translateY }, { rotate }],
                }}
              />
            );
          })}
        </View>

        {/* Celebration Card */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardOpacity,
              transform: [{ translateY: cardSlide }],
            },
          ]}
        >
          {/* Animated Checkmark with Ripple */}
          <View style={styles.iconSection}>
            <Animated.View
              style={[
                styles.rippleRing,
                {
                  opacity: ringOpacity,
                  transform: [{ scale: ringScale }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.checkCircle,
                { transform: [{ scale: checkScale }] },
              ]}
            >
              <Ionicons name="checkmark" size={44} color="#FFFFFF" />
            </Animated.View>
          </View>

          <Text style={styles.title}>Order Placed!</Text>
          <Text style={styles.subtitle}>
            Your fresh groceries are confirmed for delivery
          </Text>

          {/* Savings Highlight Banner (Instamart Style) */}
          {savingsPaise > 0 ? (
            <Animated.View
              style={[
                styles.savingsBanner,
                { transform: [{ scale: savingsScale }] },
              ]}
            >
              <Text style={styles.savingsEmoji}>🎉</Text>
              <View style={styles.savingsTextWrap}>
                <Text style={styles.savingsHeadline}>
                  You saved {formatPrice(savingsPaise)}!
                </Text>
                <Text style={styles.savingsSub}>
                  Compared to local market prices
                </Text>
              </View>
            </Animated.View>
          ) : (
            <Animated.View
              style={[
                styles.savingsBanner,
                { transform: [{ scale: savingsScale }] },
              ]}
            >
              <Text style={styles.savingsEmoji}>🌿</Text>
              <View style={styles.savingsTextWrap}>
                <Text style={styles.savingsHeadline}>Best Price Guaranteed!</Text>
                <Text style={styles.savingsSub}>
                  Fresh farm-to-villa delivery
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Order Summary Pill */}
          <View style={styles.detailsBox}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order ID</Text>
              <Text style={styles.detailValue}>{orderId}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Delivering To</Text>
              <Text style={styles.detailValue}>Villa {villaNumber}</Text>
            </View>
            <View style={[styles.detailRow, { marginBottom: 0 }]}>
              <Text style={styles.detailLabel}>Amount ({paymentLabel})</Text>
              <Text style={[styles.detailValue, { color: '#1B5E20', fontSize: 15 }]}>
                {formatPrice(totalPaise)}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={onViewOrders}
            activeOpacity={0.88}
          >
            <Ionicons name="receipt-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Track My Order</Text>
          </TouchableOpacity>

          {hasWhatsApp && onSendWhatsApp && (
            <TouchableOpacity
              style={styles.whatsappBtn}
              onPress={onSendWhatsApp}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={18} color="#1B5E20" />
              <Text style={styles.whatsappBtnText}>Send Receipt on WhatsApp</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={onContinueShopping}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryBtnText}>Continue Shopping</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 35, 18, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: Spacing.lg,
    alignItems: 'center',
    ...Shadows.md,
  },
  iconSection: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  rippleRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  checkCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#1B5E20',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1A2E1A',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: Spacing.md,
  },
  savingsBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    borderWidth: 1.5,
    borderColor: '#F9BD38',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    marginBottom: Spacing.md,
    gap: 10,
  },
  savingsEmoji: {
    fontSize: 26,
  },
  savingsTextWrap: {
    flex: 1,
  },
  savingsHeadline: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1B5E20',
  },
  savingsSub: {
    fontSize: 11.5,
    color: '#6D4C00',
    fontWeight: '600',
    marginTop: 1,
  },
  detailsBox: {
    width: '100%',
    backgroundColor: '#F6FAF6',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2ECE2',
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#1B5E20',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.lg,
    gap: 8,
    marginBottom: Spacing.sm,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  whatsappBtn: {
    width: '100%',
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#A5D6A7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: Radius.lg,
    gap: 8,
    marginBottom: Spacing.sm,
  },
  whatsappBtnText: {
    color: '#1B5E20',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    paddingVertical: 8,
  },
  secondaryBtnText: {
    color: Colors.textSecondary,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
