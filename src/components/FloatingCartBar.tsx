// ============================================================
// Daily Fresh — Floating "Proceed to Cart" Bottom Bar
// ============================================================
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore } from '../store/cartStore';
import { formatPrice, getMarketPricePaise } from '../utils/format';
import { Radius, Shadows, Spacing } from '../constants/theme';

export function FloatingCartBar() {
  const router = useRouter();
  const { items, totalItems, subtotalPaise } = useCartStore();

  const count = totalItems();
  if (count === 0) return null;

  const subtotal = subtotalPaise();
  const marketTotal = items.reduce(
    (sum, i) => sum + getMarketPricePaise(i.product) * i.quantity,
    0,
  );
  const totalSavings = Math.max(0, marketTotal - subtotal);

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={styles.bar}
        onPress={() => router.push('/cart')}
        activeOpacity={0.92}
      >
        <View style={styles.left}>
          <View style={styles.countRow}>
            <Ionicons name="cart" size={18} color="#F9BD38" />
            <Text style={styles.countText}>
              {count} {count === 1 ? 'item' : 'items'} · {formatPrice(subtotal)}
            </Text>
          </View>
          {totalSavings > 0 && (
            <Text style={styles.savingsText}>
              Saving {formatPrice(totalSavings)} vs market
            </Text>
          )}
        </View>

        <View style={styles.cta}>
          <Text style={styles.ctaText}>Proceed to Cart</Text>
          <Ionicons name="arrow-forward" size={16} color="#1B5E20" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 10,
    left: Spacing.base,
    right: Spacing.base,
    zIndex: 20,
  },
  bar: {
    backgroundColor: '#1B5E20',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#2E7D32',
    ...Shadows.md,
  },
  left: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  savingsText: {
    color: '#F9BD38',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  cta: {
    backgroundColor: '#F9BD38',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.md,
    gap: 5,
  },
  ctaText: {
    color: '#1B5E20',
    fontSize: 13,
    fontWeight: '800',
  },
});
