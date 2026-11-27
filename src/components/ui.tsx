// ============================================================
// FreshCart — Reusable UI Components
// ============================================================
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';

// ─── Button ─────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  fullWidth = false,
}: ButtonProps) {
  const bg: Record<ButtonVariant, string> = {
    primary: Colors.primary,
    secondary: Colors.accent,
    outline: 'transparent',
    ghost: 'transparent',
    danger: Colors.error,
  };
  const textColor: Record<ButtonVariant, string> = {
    primary: Colors.white,
    secondary: Colors.white,
    outline: Colors.primary,
    ghost: Colors.primary,
    danger: Colors.white,
  };
  const borderColor: Record<ButtonVariant, string | undefined> = {
    primary: undefined,
    secondary: undefined,
    outline: Colors.primary,
    ghost: undefined,
    danger: undefined,
  };
  const paddingV: Record<ButtonSize, number> = { sm: 8, md: 12, lg: 16 };
  const fontSize: Record<ButtonSize, number> = {
    sm: Typography.fontSizes.sm,
    md: Typography.fontSizes.base,
    lg: Typography.fontSizes.md,
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        { backgroundColor: bg[variant], paddingVertical: paddingV[size] },
        borderColor[variant] ? { borderWidth: 1.5, borderColor: borderColor[variant] } : null,
        fullWidth ? { width: '100%' } : null,
        (disabled || loading) ? styles.btnDisabled : null,
        style,
      ]}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={textColor[variant]} size="small" />
      ) : (
        <View style={styles.btnContent}>
          {icon && <View style={styles.btnIcon}>{icon}</View>}
          <Text style={[styles.btnText, { color: textColor[variant], fontSize: fontSize[size] }]}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Badge ───────────────────────────────────────────────────

interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  size?: 'sm' | 'md';
}

export function Badge({ label, color = Colors.primary, bgColor = Colors.primarySurface, size = 'md' }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.badgeText, { color, fontSize: size === 'sm' ? 10 : 12 }]}>
        {label}
      </Text>
    </View>
  );
}

// ─── Progress Bar ────────────────────────────────────────────

interface ProgressBarProps {
  progress: number; // 0–100
  height?: number;
  reachedColor?: string;
}

export function ProgressBar({ progress, height = 8, reachedColor }: ProgressBarProps) {
  const fillColor =
    progress >= 100
      ? (reachedColor ?? Colors.progressFillReached)
      : Colors.progressFill;
  return (
    <View style={[styles.progressTrack, { height }]}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${Math.min(100, progress)}%`,
            backgroundColor: fillColor,
            height,
          },
        ]}
      />
    </View>
  );
}

// ─── Section Header ──────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={action.onPress}>
          <Text style={styles.sectionAction}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Empty State ─────────────────────────────────────────────

interface EmptyStateProps {
  emoji: string;
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void };
}

export function EmptyState({ emoji, title, subtitle, action }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySub}>{subtitle}</Text>}
      {action && (
        <Button label={action.label} onPress={action.onPress} style={{ marginTop: Spacing.base }} />
      )}
    </View>
  );
}

// ─── Chip / Filter Pill ──────────────────────────────────────

interface ChipProps {
  label: string;
  active?: boolean;
  onPress: () => void;
}

export function Chip({ label, active, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        active ? styles.chipActive : styles.chipInactive,
      ]}
      activeOpacity={0.75}
    >
      <Text style={[styles.chipText, active ? styles.chipActiveText : styles.chipInactiveText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Divider ─────────────────────────────────────────────────

export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[styles.divider, style]} />;
}

// ─── Quantity Stepper ────────────────────────────────────────

interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
}

export function Stepper({ value, min = 1, max = 100, step = 1, onChange }: StepperProps) {
  return (
    <View style={styles.stepper}>
      <TouchableOpacity
        style={[styles.stepBtn, value <= min && styles.stepBtnDisabled]}
        onPress={() => onChange(Math.max(min, value - step))}
        disabled={value <= min}
      >
        <Text style={styles.stepBtnText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.stepValue}>{value}</Text>
      <TouchableOpacity
        style={[styles.stepBtn, value >= max && styles.stepBtnDisabled]}
        onPress={() => onChange(Math.min(max, value + step))}
        disabled={value >= max}
      >
        <Text style={styles.stepBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────

const styles = StyleSheet.create({
  btn: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  btnContent: { flexDirection: 'row', alignItems: 'center' },
  btnIcon: { marginRight: Spacing.xs },
  btnText: { fontWeight: Typography.fontWeights.semibold, letterSpacing: 0.2 },
  btnDisabled: { opacity: 0.5 },

  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: { fontWeight: Typography.fontWeights.semibold },

  progressTrack: {
    backgroundColor: Colors.progressTrack,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: { borderRadius: Radius.full },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  sectionAction: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.primary,
    fontWeight: Typography.fontWeights.semibold,
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xxxl,
  },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.base },
  emptyTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptySub: {
    fontSize: Typography.fontSizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
  },
  chipActive: { backgroundColor: Colors.chipActiveBg },
  chipInactive: { backgroundColor: Colors.chipBg },
  chipText: { fontSize: Typography.fontSizes.sm, fontWeight: Typography.fontWeights.medium },
  chipActiveText: { color: Colors.chipActiveText },
  chipInactiveText: { color: Colors.chipText },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  stepBtnDisabled: { backgroundColor: Colors.borderStrong },
  stepBtnText: {
    color: Colors.white,
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    lineHeight: 20,
  },
  stepValue: {
    minWidth: 36,
    textAlign: 'center',
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
});
