// ============================================================
// FreshCart — Profile Tab
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useAppStore } from '../../src/store/appStore';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { Button } from '../../src/components/ui';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, setProfile, selectedApartmentId, orders, logout } = useAppStore();
  const { apartments } = useCatalogueStore();
  const apartment = apartments.find((a) => a.id === selectedApartmentId);

  const [name, setName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [phone, setPhone] = useState(profile?.phoneNumber ?? '');
  const [address, setAddress] = useState(profile?.defaultAddress ?? '');
  const [landmark, setLandmark] = useState(profile?.defaultLandmark ?? '');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setProfile({ name, email, phoneNumber: phone, defaultAddress: address, defaultLandmark: landmark });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLogout() {
    logout();
    router.replace('/onboarding');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Stats */}
        <View style={styles.stats}>
          <StatBox label="Orders" value={orders.length.toString()} />
          <StatBox
            label="Apartment"
            value={apartment?.name ?? '—'}
            onPress={() => router.push('/onboarding')}
          />
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Details</Text>
          <Field label="Name" value={name} onChange={setName} placeholder="Your full name" />
          <Field
            label="Email"
            value={email}
            onChange={setEmail}
            placeholder="Your email address"
            keyboardType="email-address"
          />
          <Field
            label="Phone"
            value={phone}
            onChange={setPhone}
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
          />
        </View>

        {/* Default Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Default Delivery Address</Text>
          <Field
            label="Address"
            value={address}
            onChange={setAddress}
            placeholder="Flat no, building, street…"
            multiline
          />
          <Field label="Landmark" value={landmark} onChange={setLandmark} placeholder="Near park, opposite school…" />
        </View>

        <Button
          label={saved ? '✓ Saved!' : 'Save Profile'}
          onPress={handleSave}
          fullWidth
          size="lg"
          style={styles.saveBtn}
        />

        {/* Change apartment */}
        <TouchableOpacity style={styles.linkRow} onPress={() => router.push('/onboarding')} activeOpacity={0.8}>
          <Ionicons name="location-outline" size={18} color={Colors.primary} />
          <Text style={styles.linkText}>Change apartment community</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
        </TouchableOpacity>

        {/* Sign Out */}
        <TouchableOpacity style={styles.logoutRow} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={styles.statBox} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Wrapper>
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
