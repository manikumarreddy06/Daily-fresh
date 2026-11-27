# FreshCart

FreshCart is a React Native + Expo grocery shopping app for apartment communities. Families can buy at regular prices or join group-buy campaigns to unlock fixed discounted group prices.

## Quick Start

```bash
cd FreshCartApp
npm run android    # Android via Expo Go or emulator
npm run ios        # iOS (requires macOS)
npm run web        # Web preview
```

## Project Structure

```
FreshCartApp/
├── app/                      # Expo Router screens
│   ├── _layout.tsx           # Root layout (navigation config)
│   ├── index.tsx             # Entry redirect
│   ├── onboarding.tsx        # Apartment selection
│   ├── (tabs)/               # Bottom tab navigator
│   │   ├── index.tsx         # Home screen
│   │   ├── shop.tsx          # Product catalogue + search
│   │   ├── campaigns.tsx     # Group-buy campaigns
│   │   ├── orders.tsx        # Order & reservation history
│   │   └── profile.tsx       # Customer profile
│   ├── product/[id].tsx      # Product detail
│   ├── campaign/[id].tsx     # Campaign detail + reserve
│   ├── cart/index.tsx        # Shopping cart
│   ├── checkout/index.tsx    # Checkout → WhatsApp submit
│   └── orders/[id].tsx       # Order detail
│
├── src/
│   ├── types/
│   │   ├── index.ts          # All TypeScript interfaces & enums
│   │   └── schemas.ts        # Zod validation schemas
│   ├── constants/
│   │   └── theme.ts          # Colors, Typography, Spacing, Radius, Shadows
│   ├── components/
│   │   ├── ui.tsx            # Button, Badge, ProgressBar, Chip, Stepper, EmptyState
│   │   ├── ProductCard.tsx   # Product grid card with stepper
│   │   └── CampaignCard.tsx  # Campaign card with progress
│   ├── store/
│   │   ├── appStore.ts       # App state: apartment, profile, orders, reservations
│   │   ├── cartStore.ts      # Cart items (persisted)
│   │   └── catalogueStore.ts # Remote catalogue with 15-min cache
│   ├── services/
│   │   └── catalogueService.ts # GitHub JSON fetch + Zod parse
│   └── utils/
│       └── format.ts         # Price, date, WhatsApp message formatters
│
└── freshcart-data/           # Data repository (deploy to GitHub Pages)
    └── data/
        ├── app-config.json
        ├── products.json     # 11 sample products across 5 categories
        ├── categories.json   # 5 categories
        ├── apartments.json   # 2 active + 1 inactive apartments
        ├── campaigns.json    # 3 sample campaigns
        └── delivery-slots.json
```

## Setup: Remote Data

1. Create a **public** GitHub repository named `freshcart-data`
2. Upload the contents of `freshcart-data/` to the repo
3. Enable **GitHub Pages** (Settings → Pages → main branch / root)
4. Update `freshcart-data/data/app-config.json`:
   ```json
   {
     "catalogueBaseUrl": "https://YOUR_USERNAME.github.io/freshcart-data/data",
     "whatsappNumber": "91XXXXXXXXXX"
   }
   ```
5. Update `src/services/catalogueService.ts` → `DEFAULT_BASE_URL` with your GitHub Pages URL

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 58 + React Native 0.88 |
| Language | TypeScript 6 (strict) |
| Navigation | Expo Router v3 (file-based) |
| State | Zustand v5 + AsyncStorage persistence |
| Validation | Zod v4 |
| Icons | @expo/vector-icons (Ionicons) |
| Data | GitHub Pages JSON |
| Order intake | WhatsApp deep link |

## Business Rules Implemented

- ✅ Only active apartments selectable at onboarding
- ✅ Campaign progress capped at 100%
- ✅ Deadline check before reservation
- ✅ Max quantity check before reservation
- ✅ Price snapshots saved on each order
- ✅ Payment collected only after confirmation (WhatsApp message makes this explicit)
- ✅ No customer data in public JSON
- ✅ Separate lifecycles for regular orders and group-buy reservations
- ✅ Catalogue cached for 15 minutes (offline support)
- ✅ Delivery fee configured per apartment

## APK Generation

```bash
# Install EAS CLI
npm install -g eas-cli

# Login and configure
eas login
eas build:configure

# Build APK for Android
eas build --platform android --profile preview
```
