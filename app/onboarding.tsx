// ============================================================
// FreshCart — Authentication & Onboarding Screen (Sign In / Sign Up)
// ============================================================
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../src/constants/theme';
import { useCatalogueStore } from '../src/store/catalogueStore';
import { useAppStore } from '../src/store/appStore';
import { Button } from '../src/components/ui';
import type { Apartment } from '../src/types';

// Static demo credentials
const STATIC_EMAIL = 'user@dailyfresh.com';
const STATIC_PASSWORD = 'password123';

export default function OnboardingScreen() {
  const router = useRouter();
  const { apartments, fetchAll, isLoading } = useCatalogueStore();
  const { selectApartment, setProfile, completeOnboarding, selectedApartmentId, profile } = useAppStore();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  // Sign In state (prefilled with static demo credentials)
  const [signInEmail, setSignInEmail] = useState(STATIC_EMAIL);
  const [signInPassword, setSignInPassword] = useState(STATIC_PASSWORD);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInError, setSignInError] = useState('');

  // Sign Up state
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpApartmentId, setSignUpApartmentId] = useState<string | null>(selectedApartmentId);
  const [signUpError, setSignUpError] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const activeApartments = apartments.filter((a) => a.isActive);

  // Set default apartment if not selected
  useEffect(() => {
    if (!signUpApartmentId && activeApartments.length > 0) {
      setSignUpApartmentId(activeApartments[0].id);
    }
  }, [activeApartments]);

  // Handle Quick Demo Login
  function handleQuickDemoLogin() {
    setSignInEmail(STATIC_EMAIL);
    setSignInPassword(STATIC_PASSWORD);
    loginWithCredentials(STATIC_EMAIL);
  }

  // Handle Sign In submission
  function handleSignIn() {
    setSignInError('');
    if (!signInEmail.trim()) {
      setSignInError('Please enter your email address.');
      return;
    }
    if (!signInPassword) {
      setSignInError('Please enter your password.');
      return;
    }

    // Accepts static credentials or any validly formatted test credentials
    if (signInEmail.toLowerCase() === STATIC_EMAIL.toLowerCase() && signInPassword !== STATIC_PASSWORD) {
      setSignInError('Invalid password. Demo password is: ' + STATIC_PASSWORD);
      return;
    }

    loginWithCredentials(signInEmail.trim());
  }

  function loginWithCredentials(email: string) {
    // Pick existing apartment or first active apartment
    const aptId = selectedApartmentId || (activeApartments.length > 0 ? activeApartments[0].id : 'apt-01');
    selectApartment(aptId);

    setProfile({
      name: profile?.name || 'Daily Fresh Customer',
      email,
      phoneNumber: profile?.phoneNumber || '9876543210',
      apartmentId: aptId,
      defaultAddress: profile?.defaultAddress || 'Tower A, Flat 402',
      defaultLandmark: profile?.defaultLandmark || 'Near Clubhouse',
    });

    completeOnboarding();
    router.replace('/(tabs)');
  }

  // Handle Sign Up submission
  function handleSignUp() {
    setSignUpError('');
    if (!signUpName.trim()) {
      setSignUpError('Please enter your full name.');
      return;
    }
    if (!signUpEmail.trim() || !signUpEmail.includes('@')) {
      setSignUpError('Please enter a valid email address.');
      return;
    }
    if (!signUpPhone.trim() || signUpPhone.trim().length < 10) {
      setSignUpError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!signUpPassword || signUpPassword.length < 6) {
      setSignUpError('Password must be at least 6 characters long.');
      return;
    }
    if (!signUpApartmentId) {
      setSignUpError('Please select your apartment community.');
      return;
    }

    selectApartment(signUpApartmentId);
    setProfile({
      name: signUpName.trim(),
      email: signUpEmail.trim(),
      phoneNumber: signUpPhone.trim(),
      apartmentId: signUpApartmentId,
    });

    completeOnboarding();
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Image
              source={require('../assets/logo.png')}
              style={{ width: 72, height: 72, borderRadius: 36, marginBottom: 8 }}
              resizeMode="contain"
            />
            <Text style={styles.logo}>Daily Fresh</Text>
            <Text style={styles.tagline}>Fresh farm groceries delivered to your door</Text>
          </View>

          {/* Mode Switcher Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'signin' && styles.tabBtnActive]}
              onPress={() => {
                setMode('signin');
                setSignInError('');
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, mode === 'signin' && styles.tabTextActive]}>
                Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, mode === 'signup' && styles.tabBtnActive]}
              onPress={() => {
                setMode('signup');
                setSignUpError('');
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>

          {/* Static Credentials Helper Banner */}
          <View style={styles.demoBanner}>
            <View style={styles.demoBannerHeader}>
              <Ionicons name="key-outline" size={18} color={Colors.primaryDark} />
              <Text style={styles.demoBannerTitle}>Demo Account Credentials</Text>
            </View>
            <Text style={styles.demoBannerRow}>
              Email: <Text style={styles.demoBold}>{STATIC_EMAIL}</Text>
            </Text>
            <Text style={styles.demoBannerRow}>
              Password: <Text style={styles.demoBold}>{STATIC_PASSWORD}</Text>
            </Text>
            <TouchableOpacity
              style={styles.quickFillBtn}
              onPress={handleQuickDemoLogin}
              activeOpacity={0.85}
            >
              <Ionicons name="flash" size={14} color={Colors.white} />
              <Text style={styles.quickFillBtnText}>1-Tap Demo Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* SIGN IN FORM */}
          {mode === 'signin' && (
            <View style={styles.formContainer}>
              <Text style={styles.formTitle}>Welcome back!</Text>
              <Text style={styles.formSubtitle}>Sign in to your Daily Fresh account</Text>

              {signInError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>⚠️ {signInError}</Text>
                </View>
              ) : null}

              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signInEmail}
                    onChangeText={setSignInEmail}
                    placeholder="Enter email"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signInPassword}
                    onChangeText={setSignInPassword}
                    placeholder="Enter password"
                    placeholderTextColor={Colors.textTertiary}
                    secureTextEntry={!showSignInPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowSignInPassword(!showSignInPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showSignInPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={Colors.textTertiary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <Button
                label="Sign In"
                onPress={handleSignIn}
                fullWidth
                size="lg"
                style={{ marginTop: Spacing.md }}
              />

              <View style={styles.switchRow}>
                <Text style={styles.switchText}>Don't have an account?</Text>
                <TouchableOpacity onPress={() => setMode('signup')} activeOpacity={0.7}>
                  <Text style={styles.switchLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* SIGN UP FORM */}
          {mode === 'signup' && (
            <View style={styles.formContainer}>
              <Text style={styles.formTitle}>Create Account</Text>
              <Text style={styles.formSubtitle}>Join Daily Fresh for your community</Text>

              {signUpError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>⚠️ {signUpError}</Text>
                </View>
              ) : null}

              {/* Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signUpName}
                    onChangeText={setSignUpName}
                    placeholder="e.g. Ramesh Sharma"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signUpEmail}
                    onChangeText={setSignUpEmail}
                    placeholder="e.g. ramesh@example.com"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Phone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile Number</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signUpPhone}
                    onChangeText={setSignUpPhone}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Create Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={signUpPassword}
                    onChangeText={setSignUpPassword}
                    placeholder="At least 6 characters"
                    placeholderTextColor={Colors.textTertiary}
                    secureTextEntry={!showSignUpPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowSignUpPassword(!showSignUpPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={showSignUpPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={Colors.textTertiary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Apartment Community Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Select Apartment Community</Text>
                {isLoading ? (
                  <ActivityIndicator color={Colors.primary} size="small" style={{ marginVertical: Spacing.sm }} />
                ) : (
                  <View style={styles.aptList}>
                    {activeApartments.map((apt) => {
                      const isSelected = signUpApartmentId === apt.id;
                      return (
                        <TouchableOpacity
                          key={apt.id}
                          style={[styles.aptOption, isSelected && styles.aptOptionSelected]}
                          onPress={() => setSignUpApartmentId(apt.id)}
                          activeOpacity={0.8}
                        >
                          <View style={styles.aptOptionRadio}>
                            {isSelected && <View style={styles.aptOptionRadioDot} />}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.aptOptionName, isSelected && styles.aptOptionNameSelected]}>
                              {apt.name}
                            </Text>
                            <Text style={styles.aptOptionLocality}>
                              {apt.locality}, {apt.city}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              <Button
                label="Create Account & Continue"
                onPress={handleSignUp}
                fullWidth
                size="lg"
                style={{ marginTop: Spacing.md }}
              />

              <View style={styles.switchRow}>
                <Text style={styles.switchText}>Already have an account?</Text>
                <TouchableOpacity onPress={() => setMode('signin')} activeOpacity={0.7}>
                  <Text style={styles.switchLink}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingBottom: Spacing.xl,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
  },
  logo: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.extrabold,
    color: Colors.white,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  tagline: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    marginTop: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: Radius.full,
  },
  tabBtnActive: {
    backgroundColor: Colors.primary,
    ...Shadows.sm,
  },
  tabText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
  },
  demoBanner: {
    backgroundColor: '#E8F5E9',
    marginHorizontal: Spacing.base,
    marginTop: Spacing.base,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  demoBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 6,
  },
  demoBannerTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primaryDark,
  },
  demoBannerRow: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  demoBold: {
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  quickFillBtn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  quickFillBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
  },
  formContainer: {
    marginHorizontal: Spacing.base,
    marginTop: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  formTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  formSubtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.medium,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: Typography.fontSizes.base,
    color: Colors.textPrimary,
    height: '100%',
  },
  eyeBtn: {
    padding: 6,
  },
  aptList: {
    gap: Spacing.xs,
  },
  aptOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  aptOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  aptOptionRadio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  aptOptionRadioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  aptOptionName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  aptOptionNameSelected: {
    color: Colors.primaryDark,
  },
  aptOptionLocality: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.base,
    gap: 6,
  },
  switchText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  switchLink: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.primary,
    fontWeight: Typography.fontWeights.bold,
  },
});
