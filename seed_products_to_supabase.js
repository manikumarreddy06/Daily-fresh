// ============================================================
// Daily Fresh — Seed Categories & Products into Supabase
// Usage: node seed_products_to_supabase.js
// ============================================================
const { createClient } = require('@supabase/supabase-js');
const categories = require('./freshcart-data/data/categories.json');
const products = require('./freshcart-data/data/products.json');

const SUPABASE_URL = 'https://aeuhfwmffdvylppgipyn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_1brckVwBk1r-hooVXjtRWQ_6v87_xOp';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function seed() {
  console.log(`Seeding ${categories.length} categories...`);
  const catRows = categories.map((c) => ({
    id: c.id,
    name: c.name,
    image_url: c.imageUrl,
    display_order: c.displayOrder,
    is_active: c.isActive,
  }));

  const { error: catErr } = await supabase
    .from('categories')
    .upsert(catRows, { onConflict: 'id' });

  if (catErr) {
    console.error('Error seeding categories:', catErr.message);
    process.exit(1);
  }
  console.log('Categories seeded successfully.');

  console.log(`Seeding ${products.length} products...`);
  const prodRows = products.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description || '',
    category_id: p.categoryId,
    regular_price_paise: p.regularPricePaise,
    market_price_paise: p.marketPricePaise || null,
    unit: p.unit,
    minimum_order_quantity: p.minimumOrderQuantity,
    quantity_step: p.quantityStep,
    image_url: p.imageUrl,
    is_active: true,
    is_available: p.isAvailable,
    is_featured: p.isFeatured,
    display_order: p.displayOrder,
    updated_at: p.updatedAt || new Date().toISOString(),
  }));

  const { error: prodErr } = await supabase
    .from('products')
    .upsert(prodRows, { onConflict: 'id' });

  if (prodErr) {
    console.error('Error seeding products:', prodErr.message);
    process.exit(1);
  }
  console.log('Products seeded successfully!');
}

seed();
