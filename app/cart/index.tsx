// ============================================================
// FreshCart — Cart Screen
// ============================================================
import React from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../src/constants/theme';
import { useCartStore } from '../../src/store/cartStore';
import { useAppStore } from '../../src/store/appStore';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { Button, Stepper, Divider, EmptyState } from '../../src/components/ui';
import { formatPrice } from '../../src/utils/format';
import type { CartItem } from '../../src/types';

export default function CartScreen() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, subtotalPaise } = useCartStore();
  const { selectedApartmentId } = useAppStore();
  const { apartments } = useCatalogueStore();

  const apartment = apartments.find((a) => a.id === selectedApartmentId);
  const deliveryFee = 0; // Free community delivery
  const minimumOrder = 0;
  const subtotal = subtotalPaise();
  const total = subtotal + deliveryFee;
  const belowMinimum = false;

  function handleClearCart() {
    Alert.alert('Clear Cart', 'Remove all items from cart?', [
      { text: 'Yes, Clear', style: 'destructive', onPress: clearCart },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Cart ({items.length})</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={handleClearCart}>
            <Ionicons name="trash-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      {items.length === 0 ? (
        <EmptyState
          emoji="🛒"
          title="Cart is empty"
          subtitle="Add some fresh groceries to get started!"
          action={{ label: 'Shop Now', onPress: () => router.push('/(tabs)/shop') }}
        />
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i.product.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <CartItemRow
                item={item}
                onQuantityChange={(q) => updateQuantity(item.product.id, q)}
                onRemove={() => removeItem(item.product.id)}
              />
            )}
            ItemSeparatorComponent={() => <Divider style={{ marginHorizontal: Spacing.base }} />}
          />

          {/* Summary */}
          <View style={styles.summary}>
            <SummaryRow label="Subtotal" value={formatPrice(subtotal)} />
            <SummaryRow label="Delivery fee" value="FREE" />
            <Divider />
            <SummaryRow label="Total" value={formatPrice(total)} bold />

            {belowMinimum && (
              <View style={styles.warningBox}>
                <Ionicons name="warning-outline" size={16} color={Colors.warning} />
                <Text style={styles.warningText}>
                  Minimum order is {formatPrice(minimumOrder)}. Add {formatPrice(minimumOrder - subtotal)} more.
                </Text>
              </View>
            )}

            <Button
              label="Proceed to Checkout"
              onPress={() => router.push('/checkout')}
              disabled={belowMinimum || items.length === 0}
              fullWidth
              size="lg"
              style={{ marginTop: Spacing.md }}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function CartItemRow({
  item,
  onQuantityChange,
  onRemove,
}: {
  item: CartItem;
  onQuantityChange: (q: number) => void;
  onRemove: () => void;
}) {
  return (
    <View style={styles.itemRow}>
      <Image source={{ uri: item.product.imageUrl }} style={styles.itemImage} resizeMode="cover" />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
        <Text style={styles.itemPrice}>{formatPrice(item.unitPricePaise)}/{item.product.unit}</Text>
        <View style={styles.itemActions}>
          <Stepper
            value={item.quantity}
            min={0}
            step={item.product.quantityStep}
            onChange={(q) =>
              onQuantityChange(q < item.product.minimumOrderQuantity ? 0 : q)
            }
          />
          <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.itemSubtotal}>
        {formatPrice(item.unitPricePaise * item.quantity)}
      </Text>
    </View>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && styles.summaryBold]}>{label}</Text>
      <Text style={[styles.summaryValue, bold && styles.summaryBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  backBtn: { marginRight: Spacing.md },
  headerTitle: { flex: 1, fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.white },
  list: { paddingVertical: Spacing.sm, paddingBottom: Spacing.xxl },
  itemRow: {
    flexDirection: 'row',
    padding: Spacing.base,
    backgroundColor: Colors.surface,
    alignItems: 'flex-start',
  },
  itemImage: { width: 72, height: 72, borderRadius: Radius.sm, backgroundColor: Colors.surfaceVariant, marginRight: Spacing.md },
  itemInfo: { flex: 1, marginRight: Spacing.sm },
  itemName: { fontSize: Typography.fontSizes.sm, fontWeight: Typography.fontWeights.semibold, color: Colors.textPrimary },
  itemPrice: { fontSize: Typography.fontSizes.sm, color: Colors.primary, marginTop: 2, marginBottom: Spacing.sm },
  itemActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  removeBtn: { padding: Spacing.xs },
  itemSubtotal: { fontSize: Typography.fontSizes.base, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary, minWidth: 60, textAlign: 'right' },
  summary: {
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.xs },
  summaryLabel: { fontSize: Typography.fontSizes.base, color: Colors.textSecondary },
  summaryValue: { fontSize: Typography.fontSizes.base, color: Colors.textPrimary },
  summaryBold: { fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary, fontSize: Typography.fontSizes.md },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningSurface,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  warningText: { flex: 1, fontSize: Typography.fontSizes.sm, color: Colors.warning },
});
