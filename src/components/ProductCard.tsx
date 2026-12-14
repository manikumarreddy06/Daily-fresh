// ============================================================
// Daily Fresh — Product Card Component (with Market Price Comparison)
// ============================================================
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { formatPrice, getMarketPricePaise, getSavingsPercent } from '../utils/format';
import type { Product } from '../types';
import { Stepper } from './ui';

interface ProductCardProps {
  product: Product;
  quantity?: number;
  onPress: () => void;
  onAddToCart?: () => void;
  onQuantityChange?: (qty: number) => void;
}

export function ProductCard({
  product,
  quantity = 0,
  onPress,
  onAddToCart,
  onQuantityChange,
}: ProductCardProps) {
  const marketPrice = getMarketPricePaise(product);
  const savingsPct = getSavingsPercent(product.regularPricePaise, marketPrice);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
        {!product.isAvailable && (
          <View style={styles.unavailableOverlay}>
            <Text style={styles.unavailableText}>Out of Stock</Text>
          </View>
        )}
        {savingsPct > 0 && (
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsBadgeText}>{savingsPct}% OFF</Text>
          </View>
        )}
        {product.isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Fresh Pick</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.unit}>{product.minimumOrderQuantity} {product.unit}</Text>

        <View style={styles.bottomRow}>
          <View style={styles.priceBlock}>
            <Text style={styles.marketPrice}>Mkt {formatPrice(marketPrice)}</Text>
            <Text style={styles.price}>{formatPrice(product.regularPricePaise)}</Text>
          </View>

          <View style={styles.actions}>
            {quantity > 0 && onQuantityChange ? (
              <Stepper
                value={quantity}
                min={0}
                step={product.quantityStep}
                onChange={(q) =>
                  onQuantityChange(q < product.minimumOrderQuantity ? 0 : q)
                }
              />
            ) : (
              <TouchableOpacity
                style={[styles.addBtn, !product.isAvailable && styles.addBtnDisabled]}
                onPress={onAddToCart}
                disabled={!product.isAvailable}
                activeOpacity={0.8}
              >
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    flex: 1,
    margin: Spacing.xs,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    ...Shadows.sm,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1.15,
    backgroundColor: Colors.surfaceVariant,
  },
  image: { width: '100%', height: '100%' },
  unavailableOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableText: {
    color: Colors.white,
    fontWeight: Typography.fontWeights.semibold,
    fontSize: Typography.fontSizes.sm,
  },
  savingsBadge: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
    backgroundColor: '#1B5E20',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  savingsBadgeText: {
    color: '#F9BD38',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  featuredBadge: {
    position: 'absolute',
    top: Spacing.xs,
    left: Spacing.xs,
    backgroundColor: '#F9BD38',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  featuredText: {
    color: '#1B5E20',
    fontSize: 10,
    fontWeight: '800',
  },
  info: {
    padding: Spacing.sm,
    flex: 1,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    minHeight: 34,
    lineHeight: 17,
  },
  unit: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textTertiary,
    marginTop: 2,
    marginBottom: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  priceBlock: {
    justifyContent: 'flex-end',
  },
  marketPrice: {
    fontSize: 11,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  price: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.extrabold,
    color: Colors.primaryDark,
  },
  actions: {},
  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  addBtnDisabled: { backgroundColor: Colors.borderStrong },
  addBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
  },
});
