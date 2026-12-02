// ============================================================
// Daily Fresh — Home Screen (Redesigned with Market Price Comparison)
// ============================================================
import React, { useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Image, ActivityIndicator, AppState,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { useCartStore } from '../../src/store/cartStore';
import { ProductCard } from '../../src/components/ProductCard';
import { FloatingCartBar } from '../../src/components/FloatingCartBar';
import { SectionHeader, Button } from '../../src/components/ui';
import { formatPrice } from '../../src/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const { products, categories, fetchAll, refresh, isLoading, error } =
    useCatalogueStore();
  const { addItem, items, totalItems } = useCartStore();

  useFocusEffect(
    useCallback(() => {
      fetchAll();
      const interval = setInterval(() => {
        fetchAll();
      }, 30000);
      return () => clearInterval(interval);
    }, [fetchAll]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') fetchAll(true);
    });
    return () => sub.remove();
  }, [fetchAll]);

  const featured = products.filter((p) => p.isFeatured && p.isAvailable).slice(0, 8);
  const cartCount = totalItems();

  function getCartQty(productId: string) {
    return items.find((i) => i.product.id === productId)?.quantity ?? 0;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Header — Branded Daily Fresh (no apartment name) */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.appTitle}>Daily Fresh</Text>
            <Text style={styles.appTagline}>BEST QUALITY &amp; BEST PRICE</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => router.push('/cart')}
          activeOpacity={0.85}
        >
          <Ionicons name="cart-outline" size={24} color={Colors.white} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, cartCount > 0 && { paddingBottom: 90 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={Colors.primary} />
        }
      >
        {/* Offline Warning Banner */}
        {error && products.length > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color={Colors.warning} />
            <Text style={styles.warningBannerText}>
              Showing cached catalogue. Pull down to retry.
            </Text>
          </View>
        )}

        {/* Empty / Error state */}
        {error && products.length === 0 && !isLoading && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ Could not load catalogue. Please check connection.</Text>
            <Button label="Retry" onPress={refresh} style={{ marginTop: Spacing.sm }} />
          </View>
        )}

        {/* Loading Spinner */}
        {isLoading && products.length === 0 && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading fresh groceries…</Text>
          </View>
        )}

        {/* Search Bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => router.push({ pathname: '/(tabs)/shop', params: { focusSearch: '1' } })}
          activeOpacity={0.85}
        >
          <Ionicons name="search-outline" size={18} color={Colors.primary} />
          <Text style={styles.searchPlaceholder}>Search fresh vegetables, fruits, milk…</Text>
          <Ionicons name="options-outline" size={16} color={Colors.textTertiary} />
        </TouchableOpacity>

        {/* Free Delivery Promise Pill */}
        <View style={styles.promiseStrip}>
          <View style={styles.promiseItem}>
            <Ionicons name="leaf" size={14} color="#1B5E20" />
            <Text style={styles.promiseText}>Farm Fresh</Text>
          </View>
          <View style={styles.promiseDot} />
          <View style={styles.promiseItem}>
            <Ionicons name="pricetag" size={14} color="#1B5E20" />
            <Text style={styles.promiseText}>Below Market Price</Text>
          </View>
          <View style={styles.promiseDot} />
          <View style={styles.promiseItem}>
            <Ionicons name="bicycle" size={14} color="#1B5E20" />
            <Text style={styles.promiseText}>Free Delivery</Text>
          </View>
        </View>

        {/* Browse Categories Section */}
        {categories.length > 0 && (
          <View style={styles.categoriesSection}>
            <SectionHeader
              title="Shop by Category"
              action={{ label: 'See all →', onPress: () => router.push('/(tabs)/shop') }}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
              contentContainerStyle={styles.categoryScrollContent}
            >
              {categories
                .filter((c) => c.isActive)
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.categoryChip}
                    onPress={() =>
                      router.push({ pathname: '/(tabs)/shop', params: { categoryId: cat.id } })
                    }
                    activeOpacity={0.85}
                  >
                    <View style={styles.categoryIconWrap}>
                      <Image source={{ uri: cat.imageUrl }} style={styles.categoryIcon} />
                    </View>
                    <Text style={styles.categoryLabel} numberOfLines={1}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        )}

        {/* Featured Products Section */}
        {featured.length > 0 && (
          <View style={styles.productsSection}>
            <SectionHeader
              title="Fresh Picks Today"
              action={{ label: 'Shop all', onPress: () => router.push('/(tabs)/shop') }}
            />
            <View style={styles.productsGrid}>
              {featured.map((item) => (
                <View key={item.id} style={styles.gridItem}>
                  <ProductCard
                    product={item}
                    quantity={getCartQty(item.id)}
                    onPress={() => router.push(`/product/${item.id}`)}
                    onAddToCart={() => addItem(item, item.minimumOrderQuantity)}
                    onQuantityChange={(q) => useCartStore.getState().updateQuantity(item.id, q)}
                  />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#1B5E20' },
  header: {
    backgroundColor: '#1B5E20',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  appTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 0.4,
  },
  appTagline: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#F9BD38',
    letterSpacing: 1.1,
    marginTop: 1,
  },
  cartBtn: {
    padding: 8,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#F9BD38',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#1B5E20',
    fontSize: 10,
    fontWeight: '800',
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  scrollContent: { paddingBottom: Spacing.xxl, paddingTop: Spacing.xs },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    gap: Spacing.xs,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.xs,
    borderRadius: Radius.sm,
  },
  warningBannerText: {
    color: Colors.warning,
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.medium,
    flex: 1,
  },
  errorBox: {
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    borderRadius: Radius.md,
    margin: Spacing.base,
    alignItems: 'center',
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSizes.sm,
    textAlign: 'center',
  },
  loadingBox: { padding: Spacing.xl, alignItems: 'center' },
  loadingText: { marginTop: Spacing.sm, color: Colors.textSecondary, fontSize: Typography.fontSizes.xs },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: 11,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#E2ECE2',
    ...Shadows.sm,
  },
  searchPlaceholder: {
    flex: 1,
    color: Colors.textTertiary,
    fontSize: Typography.fontSizes.sm,
  },
  promiseStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8E1',
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  promiseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  promiseText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1B5E20',
  },
  promiseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D97706',
    marginHorizontal: 8,
  },

  // Price Comparison Card
  compareCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: '#D4E8D4',
    overflow: 'hidden',
    ...Shadows.sm,
  },
  compareHeader: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#D4E8D4',
  },
  compareHeaderLeft: { flex: 1 },
  compareTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '800',
    color: '#1B5E20',
  },
  compareSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  saveTag: {
    backgroundColor: '#F9BD38',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  saveTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1B5E20',
    letterSpacing: 0.5,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    backgroundColor: '#F9FBF9',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF3EE',
  },
  colHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textTertiary,
    letterSpacing: 0.5,
  },
  colCenter: { flex: 0.9, textAlign: 'center' },
  colRight: { flex: 1.1, alignItems: 'flex-end', justifyContent: 'center' },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F1',
  },
  compareItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  compareItemUnit: {
    fontSize: 10.5,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  compareMarket: {
    fontSize: 12.5,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  compareOurPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1B5E20',
  },
  rowSaveBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: '#A5D6A7',
  },
  rowSaveText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#1B5E20',
  },
  compareFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    backgroundColor: '#F6FAF6',
    borderTopWidth: 1,
    borderTopColor: '#EEF3EE',
  },
  compareFooterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1B5E20',
  },

  // Categories
  categoriesSection: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  categoryScroll: { marginTop: Spacing.xs },
  categoryScrollContent: {
    paddingRight: Spacing.base,
    paddingVertical: 4,
  },
  categoryChip: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    width: 78,
    height: 86,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    ...Shadows.sm,
  },
  categoryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#F1F8E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIcon: { width: 44, height: 44 },
  categoryLabel: {
    fontSize: 11,
    color: Colors.textPrimary,
    marginTop: 5,
    textAlign: 'center',
    fontWeight: '600',
  },

  // Products
  productsSection: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
    marginTop: Spacing.xs,
  },
  gridItem: {
    width: '50%',
    padding: 4,
  },
});
