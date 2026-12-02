// ============================================================
// FreshCart — Shop / Catalogue Screen
// ============================================================
import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, ScrollView,
  StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../src/constants/theme';
import { useCatalogueStore } from '../../src/store/catalogueStore';
import { useCartStore } from '../../src/store/cartStore';
import { ProductCard } from '../../src/components/ProductCard';
import { FloatingCartBar } from '../../src/components/FloatingCartBar';
import { Chip, EmptyState } from '../../src/components/ui';

export default function ShopScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string; focusSearch?: string }>();
  const { products, categories, fetchAll, refresh, isLoading, error } = useCatalogueStore();
  const { addItem, items, updateQuantity, totalItems } = useCartStore();

  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(params.categoryId ?? null);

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
    if (params.categoryId) {
      setSelectedCategory(params.categoryId);
    }
  }, [params.categoryId]);

  useEffect(() => {
    if (params.focusSearch === '1') {
      setSelectedCategory(null);
      const t = setTimeout(() => searchInputRef.current?.focus(), 150);
      return () => clearTimeout(t);
    }
  }, [params.focusSearch]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories],
  );

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) => {
      map[c.id] = c.name.toLowerCase();
    });
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);

    return products
      .filter((p) => {
        if (tokens.length > 0) {
          const catName = categoryNameMap[p.categoryId] ?? '';
          const searchable = `${p.name} ${p.description} ${catName} ${p.unit}`.toLowerCase();
          return tokens.every((token) => searchable.includes(token));
        }
        return !selectedCategory || p.categoryId === selectedCategory;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [products, search, selectedCategory, categoryNameMap]);

  function getCartQty(productId: string) {
    return items.find((i) => i.product.id === productId)?.quantity ?? 0;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shop</Text>
        <TouchableOpacity onPress={() => router.push('/cart')}>
          <Ionicons name="cart-outline" size={24} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Top Controls Container (Search + Category Filter Chips) */}
      <View style={styles.topControls}>
        {/* Offline Banner */}
        {error && products.length > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color={Colors.warning} />
            <Text style={styles.warningBannerText}>Showing cached catalogue. Pull down to retry.</Text>
          </View>
        )}

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color={Colors.textTertiary} style={styles.searchIcon} />
          <TextInput
            ref={searchInputRef}
            value={search}
            onChangeText={setSearch}
            placeholder="Search chicken, tomatoes, milk…"
            placeholderTextColor={Colors.textTertiary}
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Horizontal Filter Chips Bar */}
        <View style={styles.chipsWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContent}
          >
            <Chip
              label="All"
              active={!selectedCategory}
              onPress={() => setSelectedCategory(null)}
            />
            {activeCategories.map((cat) => (
              <Chip
                key={cat.id}
                label={cat.name}
                active={selectedCategory === cat.id}
                onPress={() =>
                  setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                }
              />
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Product Grid strictly below the top controls */}
      <FlatList
        style={styles.productList}
        data={filtered}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[
          styles.listContent,
          totalItems() > 0 && { paddingBottom: 90 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={Colors.primary} />
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            quantity={getCartQty(item.id)}
            onPress={() => router.push(`/product/${item.id}`)}
            onAddToCart={() => addItem(item, item.minimumOrderQuantity)}
            onQuantityChange={(q) => updateQuantity(item.id, q)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            emoji="🔍"
            title={search ? 'No products found' : 'No products available'}
            subtitle={search ? 'Try a different search term' : 'Check back soon'}
          />
        }
      />
      <FloatingCartBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.white,
  },
  topControls: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    ...Shadows.sm,
  },
  searchIcon: { marginRight: Spacing.sm },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
  },
  chipsWrapper: {
    paddingVertical: 4,
  },
  chipsContent: {
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  productList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.base - 4,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  columnWrapper: {
    gap: Spacing.xs,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningSurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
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
});
