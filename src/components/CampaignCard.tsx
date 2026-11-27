// ============================================================
// FreshCart — Campaign Card Component
// ============================================================
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import {
  formatPrice,
  calculateSavingsPaise,
  campaignProgress,
  timeRemainingLabel,
} from '../utils/format';
import { ProgressBar, Badge } from './ui';
import type { Campaign, Product } from '../types';

interface CampaignCardProps {
  campaign: Campaign;
  product: Product;
  onPress: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Coming Soon',
  active: 'Active',
  target_reached: 'Target Reached! 🎉',
  procurement_pending: 'Procurement in Progress',
  confirmed: 'Confirmed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

const STATUS_COLOR: Record<string, string> = {
  draft: Colors.textTertiary,
  active: Colors.primary,
  target_reached: Colors.accent,
  procurement_pending: Colors.warning,
  confirmed: Colors.success,
  failed: Colors.error,
  cancelled: Colors.textDisabled,
  completed: Colors.info,
};

export function CampaignCard({ campaign, product, onPress }: CampaignCardProps) {
  const progress = campaignProgress(campaign.reservedQuantity, campaign.targetQuantity);
  const savings = calculateSavingsPaise(campaign.regularPricePaise, campaign.groupPricePaise);
  const timeLeft = timeRemainingLabel(campaign.reservationDeadline);
  const isActive = campaign.status === 'active';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.row}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Badge
              label={STATUS_LABEL[campaign.status] ?? campaign.status}
              color={STATUS_COLOR[campaign.status]}
              bgColor={STATUS_COLOR[campaign.status] + '20'}
            />
            {isActive && (
              <Text style={styles.timeLeft}>{timeLeft}</Text>
            )}
          </View>

          <Text style={styles.name} numberOfLines={2}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.groupPrice}>{formatPrice(campaign.groupPricePaise)}</Text>
            <Text style={styles.regularPrice}>{formatPrice(campaign.regularPricePaise)}</Text>
            {savings > 0 && (
              <View style={styles.savingsBadge}>
                <Text style={styles.savingsText}>Save {formatPrice(savings)}</Text>
              </View>
            )}
          </View>

          <View style={styles.progressSection}>
            <ProgressBar progress={progress} height={6} />
            <View style={styles.progressLabels}>
              <Text style={styles.progressText}>
                {campaign.reservedQuantity}/{campaign.targetQuantity} reserved
              </Text>
              <Text style={styles.progressPct}>{Math.round(progress)}%</Text>
            </View>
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
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  row: { flexDirection: 'row' },
  image: { width: 100, height: 130, backgroundColor: Colors.surfaceVariant },
  content: { flex: 1, padding: Spacing.md },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  timeLeft: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.warning,
    fontWeight: Typography.fontWeights.semibold,
  },
  name: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  groupPrice: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  regularPrice: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  savingsBadge: {
    backgroundColor: Colors.accentSurface,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  savingsText: {
    fontSize: 10,
    color: Colors.accent,
    fontWeight: Typography.fontWeights.bold,
  },
  progressSection: { marginTop: Spacing.xs },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  progressText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  progressPct: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.primary,
    fontWeight: Typography.fontWeights.semibold,
  },
});
