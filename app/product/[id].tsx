// ============================================================
// FreshCart — Product Detail Screen
// ============================================================
import React from 'react';
import {
  View, Text, Image, ScrollView, StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { useCartStore } from '../../src/store/cartStore';
import { Button, Badge, Stepper, Divider } from '../../src/components/ui';
import { formatPrice } from '../../src/utils/format';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { products } = useCatalogueStore();
  const { addItem, items, updateQuantity } = useCartStore();

  const product = products.find((p) => p.id === id);
  const cartItem = items.find((i) => i.product.id === id);
  const cartQty = cartItem?.quantity ?? 0;

  if (!product) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Product not found</Text>
        <Button label="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
          {!product.isAvailable && (
            <View style={styles.unavailableOverlay}>
              <Text style={styles.unavailableText}>Out of Stock</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          {/* Name & Price */}
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{product.name}</Text>
              <Text style={styles.unit}>{product.minimumOrderQuantity} {product.unit} minimum</Text>
            </View>
            {product.isFeatured && (
              <Badge label="Featured" color={Colors.accent} bgColor={Colors.accentSurface} />
            )}
          </View>

          <Text style={styles.price}>{formatPrice(product.regularPricePaise)}</Text>

          <Divider />

          <Text style={styles.descTitle}>Description</Text>
          <Text style={styles.desc}>{product.description}</Text>

          <Divider />
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalInfo}>
          <Text style={styles.totalLabel}>Price</Text>
          <Text style={styles.totalPrice}>
            {formatPrice(product.regularPricePaise * Math.max(1, cartQty || product.minimumOrderQuantity))}
          </Text>
        </View>

        {cartQty > 0 ? (
          <Stepper
            value={cartQty}
            min={0}
            step={product.quantityStep}
            onChange={(q) =>
              updateQuantity(product.id, q < product.minimumOrderQuantity ? 0 : q)
            }
          />
        ) : (
          <Button
            label={product.isAvailable ? 'Add to Cart' : 'Out of Stock'}
            onPress={() => addItem(product, product.minimumOrderQuantity)}
            disabled={!product.isAvailable}
            size="lg"
            style={{ flex: 1 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  imageContainer: { width: '100%', height: 280, backgroundColor: Colors.surfaceVariant },
  image: { width: '100%', height: '100%' },
  unavailableOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableText: { color: Colors.white, fontWeight: '700', fontSize: Typography.fontSizes.lg },
  content: { padding: Spacing.base },
  nameRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.xs },
  name: { fontSize: Typography.fontSizes.xl, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary },
  unit: { fontSize: Typography.fontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
  price: { fontSize: Typography.fontSizes.xxl, fontWeight: Typography.fontWeights.extrabold, color: Colors.primary, marginVertical: Spacing.sm },
  descTitle: { fontSize: Typography.fontSizes.base, fontWeight: Typography.fontWeights.semibold, color: Colors.textPrimary, marginBottom: Spacing.xs },
  desc: { fontSize: Typography.fontSizes.base, color: Colors.textSecondary, lineHeight: 22 },
  bottomBar: {
    padding: Spacing.base,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  totalInfo: { marginRight: Spacing.sm },
  totalLabel: { fontSize: Typography.fontSizes.xs, color: Colors.textTertiary },
  totalPrice: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.base },
  notFoundText: { fontSize: Typography.fontSizes.lg, color: Colors.textSecondary },
});
