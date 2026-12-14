// ============================================================
// FreshCart — Order Detail Screen
// ============================================================
import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useAppStore } from '../../src/store/appStore';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { supabase } from '../../src/services/supabase';
import { Button, Badge, Divider } from '../../src/components/ui';
import { formatPrice, formatDate, formatTimeRange } from '../../src/utils/format';
import type { OrderStatus } from '../../src/types';

const STATUS_COLOR: Record<string, string> = {
  pending: Colors.primary,
  submitted: Colors.primary,
  confirmed: Colors.primary,
  accepted: Colors.primary,
  procured: '#7B1FA2',
  preparing: Colors.warning,
  out_for_delivery: Colors.accent,
  delivered: Colors.success,
  cancelled: Colors.error,
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'ORDER CONFIRMED',
  submitted: 'ORDER CONFIRMED',
  confirmed: 'ORDER CONFIRMED',
  accepted: 'ORDER CONFIRMED',
  procured: 'PACKED & READY',
  preparing: 'PREPARING',
  out_for_delivery: 'OUT FOR DELIVERY',
  delivered: 'DELIVERED ✓',
  cancelled: 'CANCELLED',
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { orders, setOrders } = useAppStore();
  const { deliverySlots } = useCatalogueStore();

  useEffect(() => {
    if (!id) return;

    const refreshSingleOrder = async () => {
      const { data } = await supabase
        .from('orders')
        .select('status, payment_status, updated_at')
        .eq('id', id)
        .single();
      if (data) {
        const current = useAppStore.getState().orders;
        setOrders(
          current.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status: data.status as OrderStatus,
                  paymentStatus: data.payment_status === 'paid' ? 'paid' : 'unpaid',
                  updatedAt: data.updated_at,
                }
              : o,
          ),
        );
      }
    };

    refreshSingleOrder();

    const channel = supabase
      .channel(`order-detail-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` },
        () => {
          refreshSingleOrder();
        },
      )
      .subscribe();

    const interval = setInterval(refreshSingleOrder, 10000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [id, setOrders]);

  const order = orders.find((o) => o.id === id);
  if (!order) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Order not found</Text>
        <Button label="Back to Orders" onPress={() => router.back()} />
      </View>
    );
  }

  const slot = deliverySlots.find((s) => s.id === order.deliverySlotId);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Status */}
        <View style={styles.statusCard}>
          <Badge
            label={STATUS_LABEL[order.status] ?? order.status.toUpperCase()}
            color={STATUS_COLOR[order.status] ?? Colors.info}
            bgColor={(STATUS_COLOR[order.status] ?? Colors.info) + '25'}
            size="md"
          />
          <Text style={styles.orderId}>
            {order.id.startsWith('ORD-') ? order.id : `Order #${order.id.slice(-6).toUpperCase()}`}
          </Text>
          <Text style={styles.meta}>Placed on {formatDate(order.createdAt)}</Text>
        </View>

        {/* Delivery info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery Details</Text>
          <InfoRow label="Name" value={order.customerName} />
          <InfoRow label="Phone" value={order.phoneNumber} />
          <InfoRow label="Address" value={order.deliveryAddress} />
          {order.landmark && <InfoRow label="Landmark" value={order.landmark} />}
          {slot && (
            <InfoRow
              label="Delivery slot"
              value={`${formatDate(slot.date)}\n${formatTimeRange(slot.startTime, slot.endTime)}`}
            />
          )}
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items ({order.items.length})</Text>
          {order.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Text style={styles.itemMeta}>
                  {item.quantity} {item.unit} × {formatPrice(item.unitPricePaise)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>{formatPrice(item.subtotalPaise)}</Text>
            </View>
          ))}
          <Divider />
          <InfoRow label="Subtotal" value={formatPrice(order.subtotalPaise)} />
          <InfoRow label="Delivery fee" value={formatPrice(order.deliveryFeePaise)} />
          <InfoRow label="Total" value={formatPrice(order.totalPaise)} bold />
        </View>

        {/* Payment & Confirmation Note */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment & Delivery</Text>
          <InfoRow label="Payment Method" value="Cash / UPI on Delivery" />
          <Text style={styles.paymentNote}>
            {order.status === 'delivered'
              ? 'Your order has been delivered! Thank you for shopping with Daily Fresh.'
              : 'Your order is confirmed and being prepared for doorstep delivery.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, bold && styles.infoBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, gap: Spacing.md },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  orderId: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary, marginTop: Spacing.xs },
  meta: { fontSize: Typography.fontSizes.xs, color: Colors.textTertiary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadows.sm,
  },
  cardTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.xs },
  infoLabel: { fontSize: Typography.fontSizes.sm, color: Colors.textSecondary },
  infoValue: { fontSize: Typography.fontSizes.sm, color: Colors.textPrimary, textAlign: 'right', flex: 1, marginLeft: Spacing.base },
  infoBold: { fontWeight: Typography.fontWeights.bold, fontSize: Typography.fontSizes.base, color: Colors.primary },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.sm },
  itemInfo: { flex: 1, marginRight: Spacing.sm },
  itemName: { fontSize: Typography.fontSizes.sm, fontWeight: Typography.fontWeights.medium, color: Colors.textPrimary },
  itemMeta: { fontSize: Typography.fontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
  itemTotal: { fontSize: Typography.fontSizes.sm, fontWeight: Typography.fontWeights.semibold, color: Colors.textPrimary },
  paymentNote: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    backgroundColor: Colors.surfaceVariant,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.sm,
    lineHeight: 18,
  },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.base },
  notFoundText: { fontSize: Typography.fontSizes.lg, color: Colors.textSecondary },
});
