// ============================================================
// Daily Fresh — Simplified Single-Community Checkout
// ============================================================
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useCartStore } from '../../src/store/cartStore';
import { useAppStore } from '../../src/store/appStore';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { Button, Divider } from '../../src/components/ui';
import { OrderSuccessModal } from '../../src/components/OrderSuccessModal';
import { formatPrice, getMarketPricePaise } from '../../src/utils/format';
import { orderService } from '../../src/services/orderService';

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, subtotalPaise, clearCart } = useCartStore();
  const { profile, setProfile, addOrder } = useAppStore();
  const { appConfig } = useCatalogueStore();

  const [phone, setPhone] = useState(profile?.phoneNumber ?? '');
  const [villaNumber, setVillaNumber] = useState(profile?.defaultAddress ?? '');
  const [name, setName] = useState(profile?.name ?? '');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    orderId: string;
    villaNumber: string;
    totalPaise: number;
    savingsPaise: number;
    waUrl?: string;
  } | null>(null);

  const subtotal = subtotalPaise();
  const deliveryFee = 0; // Free delivery for community
  const total = subtotal + deliveryFee;

  function validate() {
    const errs: Record<string, string> = {};

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      errs.phone = 'Phone number is required';
    } else if (cleanPhone.length < 10) {
      errs.phone = 'Please enter a valid 10-digit phone number';
    }

    if (!villaNumber.trim()) {
      errs.villaNumber = 'Villa / Flat number is required for delivery';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handlePlaceOrder() {
    if (!validate()) return;
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart before checking out.');
      return;
    }

    setSubmitting(true);

    // Save details in profile for subsequent 1-tap checkouts
    setProfile({
      phoneNumber: phone.trim(),
      defaultAddress: villaNumber.trim(),
      name: name.trim() || `Villa ${villaNumber.trim()}`,
    });

    try {
      // 1. Submit order to Supabase
      const result = await orderService.submitOrder({
        phoneNumber: phone.trim(),
        villaNumber: villaNumber.trim(),
        customerName: name.trim() || undefined,
        items,
        subtotalPaise: subtotal,
        deliveryFeePaise: deliveryFee,
        notes: notes.trim(),
      });

      const orderId = result.orderId || 'ORD-' + Date.now().toString(36).toUpperCase();

      // 2. Also record order in local Zustand store
      const orderItems = items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        purchaseType: i.purchaseType,
        quantity: i.quantity,
        unit: i.product.unit,
        unitPricePaise: i.unitPricePaise,
        subtotalPaise: i.unitPricePaise * i.quantity,
        campaignId: i.campaignId,
      }));

      addOrder({
        id: orderId,
        customerId: profile?.id ?? 'guest',
        apartmentId: 'community-01',
        customerName: name.trim() || `Resident (${villaNumber.trim()})`,
        phoneNumber: phone.trim(),
        deliveryAddress: `Villa ${villaNumber.trim()}`,
        deliverySlotId: 'slot-community',
        landmark: '',
        items: orderItems,
        subtotalPaise: subtotal,
        deliveryFeePaise: deliveryFee,
        totalPaise: total,
        status: 'accepted',
        paymentStatus: 'unpaid',
      });

      // 3. Calculate savings & build optional WhatsApp URL before clearing cart
      const marketTotal = items.reduce(
        (sum, i) => sum + getMarketPricePaise(i.product) * i.quantity,
        0,
      );
      const savingsPaise = Math.max(0, marketTotal - subtotal);

      const whatsappNumber = appConfig?.whatsappNumber?.trim();
      let waUrl: string | undefined;
      if (whatsappNumber) {
        const message =
          `🛍️ *Daily Fresh Order #${orderId}*\n\n` +
          `🏡 *Delivery to:* Villa ${villaNumber.trim()}\n` +
          `📞 *Phone:* ${phone.trim()}\n\n` +
          `*Items Ordered:*\n` +
          items
            .map(
              (i) =>
                `• ${i.product.name} × ${i.quantity} ${i.product.unit} (${formatPrice(i.unitPricePaise * i.quantity)})`,
            )
            .join('\n') +
          `\n\n*Total Amount:* ${formatPrice(total)} (Cash on Delivery)\n` +
          (savingsPaise > 0 ? `*You Saved:* ${formatPrice(savingsPaise)} vs Market!\n` : '') +
          `\nThank you!`;
        waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      }

      // 4. Clear cart & trigger Instamart-style celebration modal
      clearCart();
      setSuccessInfo({
        orderId,
        villaNumber: villaNumber.trim(),
        totalPaise: total,
        savingsPaise,
        waUrl,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      Alert.alert('Error', `Could not place order: ${msg}. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery &amp; Checkout</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <View style={styles.communityBanner}>
          <Ionicons name="home" size={20} color={Colors.primary} />
          <View style={styles.communityText}>
            <Text style={styles.communityTitle}>Community Doorstep Delivery</Text>
            <Text style={styles.communitySub}>Fresh vegetables &amp; groceries delivered directly to your villa.</Text>
          </View>
        </View>

        {/* Required Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery Details</Text>
          <Text style={styles.cardSubtitle}>Only your phone and villa number are required</Text>

          {/* Villa Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Villa / Flat Number <Text style={styles.required}>*</Text></Text>
            <View style={[styles.inputWrapper, !!errors.villaNumber && styles.inputError]}>
              <Ionicons name="business-outline" size={20} color={Colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={villaNumber}
                onChangeText={(val) => {
                  setVillaNumber(val);
                  if (errors.villaNumber) setErrors((e) => ({ ...e, villaNumber: '' }));
                }}
                placeholder="e.g. Villa 42, V-108, Flat 3B"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
            {!!errors.villaNumber && <Text style={styles.errorText}>{errors.villaNumber}</Text>}
          </View>

          {/* Phone Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number <Text style={styles.required}>*</Text></Text>
            <View style={[styles.inputWrapper, !!errors.phone && styles.inputError]}>
              <Ionicons name="call-outline" size={20} color={Colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={phone}
                onChangeText={(val) => {
                  setPhone(val);
                  if (errors.phone) setErrors((e) => ({ ...e, phone: '' }));
                }}
                placeholder="10-digit mobile number"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="phone-pad"
                maxLength={13}
              />
            </View>
            {!!errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
          </View>

          {/* Optional Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Your Name <Text style={styles.optional}>(Optional)</Text></Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color={Colors.textTertiary} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Ramesh Kumar"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
          </View>

          {/* Delivery Note */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Special Delivery Instructions <Text style={styles.optional}>(Optional)</Text></Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="document-text-outline" size={20} color={Colors.textTertiary} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Leave at door, call before arriving"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Method</Text>
          <View style={styles.paymentRow}>
            <Ionicons name="cash-outline" size={24} color="#2E7D32" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.paymentName}>Cash / UPI on Delivery</Text>
              <Text style={styles.paymentDesc}>Pay upon receiving your fresh groceries</Text>
            </View>
            <View style={styles.radioSelected}>
              <View style={styles.radioDot} />
            </View>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary ({items.length} items)</Text>
          {items.map((i) => (
            <View key={i.product.id} style={styles.summaryItem}>
              <Text style={styles.summaryItemName} numberOfLines={1}>
                {i.product.name} × {i.quantity} {i.product.unit}
              </Text>
              <Text style={styles.summaryItemPrice}>
                {formatPrice(i.unitPricePaise * i.quantity)}
              </Text>
            </View>
          ))}

          <Divider />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>{formatPrice(subtotal)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={[styles.summaryVal, { color: Colors.success, fontWeight: '700' }]}>FREE</Text>
          </View>

          <Divider />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
        </View>

        {/* Place Order CTA */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.btnDisabled]}
          onPress={handlePlaceOrder}
          disabled={submitting}
          activeOpacity={0.88}
        >
          {submitting ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={Colors.white} style={{ marginRight: 8 }} />
              <Text style={styles.submitBtnText}>Place Order • {formatPrice(total)}</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {successInfo && (
        <OrderSuccessModal
          visible={!!successInfo}
          orderId={successInfo.orderId}
          villaNumber={successInfo.villaNumber}
          totalPaise={successInfo.totalPaise}
          savingsPaise={successInfo.savingsPaise}
          hasWhatsApp={!!successInfo.waUrl}
          onSendWhatsApp={async () => {
            if (successInfo.waUrl) {
              try {
                await Linking.openURL(successInfo.waUrl);
              } catch {
                // Ignore if WhatsApp not installed
              }
            }
            setSuccessInfo(null);
            router.replace('/(tabs)/orders');
          }}
          onViewOrders={() => {
            setSuccessInfo(null);
            router.replace('/(tabs)/orders');
          }}
          onContinueShopping={() => {
            setSuccessInfo(null);
            router.replace('/(tabs)');
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backBtn: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '700',
    color: Colors.white,
  },
  scroll: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  communityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  communityText: {
    marginLeft: 12,
    flex: 1,
  },
  communityTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  communitySub: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textTertiary,
    marginBottom: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  required: {
    color: Colors.error,
  },
  optional: {
    fontWeight: '400',
    color: Colors.textTertiary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: '#FAFAFA',
  },
  inputError: {
    borderColor: Colors.error,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    height: 48,
    fontSize: Typography.fontSizes.md,
    color: Colors.textPrimary,
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSizes.xs,
    marginTop: 4,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F8E9',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: '#C8E6C9',
  },
  paymentName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  paymentDesc: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  radioSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryItemName: {
    flex: 1,
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    marginRight: 8,
  },
  summaryItemPrice: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  summaryVal: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  totalLabel: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: '800',
    color: Colors.primary,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    height: 54,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
    ...Shadows.md,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizes.md,
    fontWeight: '700',
  },
});
