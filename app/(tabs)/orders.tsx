// ============================================================
// Daily Fresh — Orders Tab (Live Sync with Supabase)
// ============================================================
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useAppStore } from '../../src/store/appStore';
import { orderService } from '../../src/services/orderService';
import { supabase } from '../../src/services/supabase';
import { EmptyState } from '../../src/components/ui';
import { formatPrice, formatDate } from '../../src/utils/format';
import type { CustomerOrder, OrderStatus } from '../../src/types';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Order Confirmed',
  submitted: 'Order Confirmed',
  confirmed: 'Order Confirmed',
  accepted: 'Order Confirmed',
  procured: 'Packed & Ready',
  preparing: 'Being Prepared',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered ✓',
  cancelled: 'Cancelled',
};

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

export default function OrdersScreen() {
  const router = useRouter();
  const { orders: localOrders, profile, setOrders } = useAppStore();
  const [remoteOrders, setRemoteOrders] = useState<CustomerOrder[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const syncOrders = useCallback(async (silent = false) => {
    const phone = profile?.phoneNumber?.trim();
    if (!phone) return;
    if (!silent) setRefreshing(true);
    try {
      const data = await orderService.getOrdersByPhone(phone);
      if (Array.isArray(data) && data.length > 0) {
        const mapped: CustomerOrder[] = data.map((row: any) => ({
          id: row.id,
          customerId: profile?.id ?? 'guest',
          apartmentId: 'community-01',
          customerName: row.customer_name || 'Resident',
          phoneNumber: row.customer_phone,
          deliveryAddress: `Villa ${row.villa_number}`,
          landmark: '',
          deliverySlotId: 'slot-community',
          items: (row.order_items || []).map((it: any) => ({
            productId: it.product_id,
            productName: it.product_name,
            purchaseType: 'regular',
            quantity: Number(it.quantity),
            unit: it.unit,
            unitPricePaise: Number(it.unit_price_paise),
            subtotalPaise: Number(it.total_paise),
          })),
          subtotalPaise: Number(row.subtotal_paise),
          deliveryFeePaise: Number(row.delivery_fee_paise || 0),
          totalPaise: Number(row.total_paise),
          status: (row.status || 'confirmed') as OrderStatus,
          paymentStatus: row.payment_status === 'paid' ? 'paid' : 'unpaid',
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));
        setRemoteOrders(mapped);
        setOrders(mapped);
      }
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, [profile?.phoneNumber, profile?.id, setOrders]);

  useFocusEffect(
    useCallback(() => {
      syncOrders(false);

      const phone = profile?.phoneNumber?.trim();
      if (!phone) return;

      const channel = supabase
        .channel(`mobile-orders-${phone}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `customer_phone=eq.${phone}`,
          },
          () => {
            syncOrders(true);
          },
        )
        .subscribe();

      const interval = setInterval(() => {
        syncOrders(true);
      }, 10000);

      return () => {
        supabase.removeChannel(channel);
        clearInterval(interval);
      };
    }, [syncOrders, profile?.phoneNumber]),
  );

  // Merge remote orders (authoritative status) with any local-only orders
  const displayOrders = React.useMemo(() => {
    if (remoteOrders.length === 0) return localOrders;
    const remoteIds = new Set(remoteOrders.map((o) => o.id));
    const localOnly = localOrders.filter((o) => !remoteIds.has(o.id));
    return [...remoteOrders, ...localOnly];
  }, [remoteOrders, localOrders]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Orders</Text>
      </View>

      <FlatList
        data={displayOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => syncOrders(false)}
            tintColor={Colors.primary}
          />
        }
        renderItem={({ item: order }) => {
          const badgeColor = STATUS_COLOR[order.status] ?? Colors.info;
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/orders/${order.id}`)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>
                  {order.id.startsWith('ORD-') ? order.id : `Order #${order.id.slice(-6).toUpperCase()}`}
                </Text>
                <View style={[styles.statusPill, { backgroundColor: badgeColor + '1A', borderColor: badgeColor }]}>
                  <View style={[styles.statusDot, { backgroundColor: badgeColor }]} />
                  <Text style={[styles.statusLabel, { color: badgeColor }]}>
                    {STATUS_LABEL[order.status] ?? order.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.meta}>
                {order.deliveryAddress} · {order.items.length} item(s) · {formatDate(order.createdAt)}
              </Text>
              <Text style={styles.total}>{formatPrice(order.totalPaise)}</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            emoji="📋"
            title="No orders yet"
            subtitle="Your grocery orders will appear here"
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.white,
  },
  list: { padding: Spacing.base, paddingBottom: Spacing.xxl, gap: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.base,
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderId: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    gap: 5,
  },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusLabel: {
    fontSize: 11,
    fontWeight: Typography.fontWeights.bold,
  },
  meta: { fontSize: Typography.fontSizes.xs, color: Colors.textTertiary, marginBottom: Spacing.xs },
  total: { fontSize: Typography.fontSizes.md, fontWeight: Typography.fontWeights.bold, color: Colors.primary },
});
