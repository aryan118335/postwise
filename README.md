# PostWise

**AI-Powered Postal Address Intelligence & Verification for India**

PostWise is an Expo / React Native mobile application for searching Indian PIN codes, inspecting matching delivery post offices, and verifying postal-area details against official Indian postal records.

## Implemented MVP Features

- **Home Dashboard (`src/app/index.tsx`):** Quick PIN/locality search, sample PIN chips, dataset coverage summary, and navigation shortcuts.
- **PIN Code & Postal Search (`src/app/search.tsx`):**
  - 6-digit Indian PIN code validation and lookup.
  - Multi-post-office support under a single PIN code (HO, SO, BO, delivery status, division, region, circle, district, and state).
  - Text search by post office name, district, or state.
- **Address Verification (`src/app/verify.tsx`):**
  - Compares user-supplied PIN code, district, state, and optional locality/post office against verified postal records.
  - Handles exact matches, partial matches, mismatches, and unknown PIN codes.
  - Clearly distinguishes **postal-area matching** from **street-level deliverability**.
- **Local Search History (`src/app/history.tsx`):** Persists recent PIN searches and verification checks locally with delete and clear-all controls.
- **About & Data Attribution (`src/app/about.tsx`):** Documents data sources, postal-area matching scope, and Government Open Data License – India (GODL-India) attribution.

## Technology Stack

- **Mobile Framework:** React Native `0.88.1` + Expo SDK `58` + Expo Router
- **Language:** TypeScript (strict mode)
- **Design System:** Custom fintech-inspired light theme (`src/constants/design-system.ts` & `src/components/ui/`)
- **Android Delivery:** EAS Build APK (`eas.json`)

## Postal Data Source & Licensing

Postal records are derived from official **Department of Posts, Ministry of Communications, Government of India** datasets published via the Open Government Data (OGD) Platform India (`data.gov.in`) under the **Government Open Data License – India (GODL-India)**. See [DATA_SOURCES.md](src/data/DATA_SOURCES.md) for full attribution details.

## Verification & Development

```bash
# TypeScript check
npx tsc --noEmit

# Verify Android Metro bundle
npx expo export --platform android --output-dir /tmp/postwise-android-bundle

# Build Android APK via EAS
npx eas-cli@latest build --platform android --profile preview
```
