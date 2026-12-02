// ============================================================
// FreshCart — Profile Tab
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useAppStore } from '../../src/store/appStore';
import { Button } from '../../src/components/ui';

export default function ProfileScreen() {
  const { profile, setProfile, orders } = useAppStore();

  const initialName = profile?.name && profile.name !== 'Daily Fresh Customer' && profile.name !== 'FreshCart Customer' ? profile.name : '';
  const initialPhone = profile?.phoneNumber && profile.phoneNumber !== '9876543210' ? profile.phoneNumber : '';
  const initialAddress = profile?.defaultAddress && profile.defaultAddress !== 'Tower A, Flat 402' ? profile.defaultAddress : '';

  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(profile?.email ?? '');
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [landmark, setLandmark] = useState(profile?.defaultLandmark ?? '');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setProfile({ name, email, phoneNumber: phone, defaultAddress: address, defaultLandmark: landmark });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Stats */}
        <View style={styles.stats}>
          <StatBox label="Total Orders" value={orders.length.toString()} />
          <StatBox
            label="Saved Villa / Flat"
            value={address.trim() || 'Not set yet'}
          />
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Details</Text>
          <Field label="Name (Optional)" value={name} onChange={setName} placeholder="Your full name" />
          <Field
            label="Phone Number"
            value={phone}
            onChange={setPhone}
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
          />
          <Field
            label="Email (Optional)"
            value={email}
            onChange={setEmail}
            placeholder="Your email address"
            keyboardType="email-address"
          />
        </View>

        {/* Default Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Delivery Address</Text>
          <Field
            label="Villa / Flat Number"
            value={address}
            onChange={setAddress}
            placeholder="e.g. Villa 42, V-108, Flat 3B"
          />
          <Field label="Delivery Instructions (Optional)" value={landmark} onChange={setLandmark} placeholder="e.g. Leave at door" />
        </View>

        <Button
          label={saved ? '✓ Saved!' : 'Save Profile'}
          onPress={handleSave}
          fullWidth
          size="lg"
          style={styles.saveBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Field({
  label, value, onChange, placeholder, keyboardType, multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        keyboardType={keyboardType ?? 'default'}
        multiline={multiline}
        style={[styles.fieldInput, multiline && styles.fieldInputMulti]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
  },
  title: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.white },
  scroll: { padding: Spacing.base, paddingBottom: Spacing.lg },
  stats: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  statValue: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.primary },
  statLabel: { fontSize: Typography.fontSizes.xs, color: Colors.textSecondary, marginTop: 2, textAlign: 'center' },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  field: { marginBottom: Spacing.sm },
  fieldLabel: { fontSize: Typography.fontSizes.xs, color: Colors.textSecondary, marginBottom: 3, fontWeight: Typography.fontWeights.medium },
  fieldInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
  fieldInputMulti: { minHeight: 64, textAlignVertical: 'top' },
  saveBtn: { marginBottom: Spacing.sm },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.md,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  linkText: { flex: 1, fontSize: Typography.fontSizes.sm, color: Colors.primary, fontWeight: Typography.fontWeights.medium },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  logoutText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.error,
    fontWeight: Typography.fontWeights.bold,
  },
});
