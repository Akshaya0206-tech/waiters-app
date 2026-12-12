# Mani’s – Staff Workspace

A waiter order-taking app for Mani’s restaurant, built with React Native and Expo. Waiters choose a table, take an
order, track delivery dish by dish, add further rounds and mark the order ready for billing.

**This is a frontend prototype.** Everything runs on the device with demo data. There is no server, no payment and no
connection to billing software. Dishes, prices and availability are sample values.

## Technology

- Expo SDK 58, React Native 0.88, TypeScript (strict)
- Expo Router for navigation
- Zustand for state, AsyncStorage for persistence
- Reanimated, Expo Haptics, Lucide icons, React Native SVG
- Plus Jakarta Sans for English and Hind Madurai for Tamil, bundled with the app
- Jest and React Native Testing Library

## Install and run

Requires Node.js 22.13 or newer.

Keep the project outside OneDrive and similar synced folders, for example in `C:\dev`. OneDrive marks synced files in a
way Node.js reads as symbolic links, which stops the app from building (`EINVAL ... readlink`) and hides test files.

```bash
npm install
npx expo start
```

| Command | Purpose |
| --- | --- |
| `npm run android` | Start and open on a connected Android device or emulator |
| `npm run web` | Preview in a browser (development convenience only) |
| `npm run check` | Type check, lint and tests |
| `npm test` | Tests only |

### Test with Expo Go

1. Install Expo Go on an Android phone. It must support **SDK 58**; if the Play Store version is older, install it from
   [expo.dev/go](https://expo.dev/go).
2. Connect the phone and computer to the same Wi-Fi network.
3. Run `npx expo start` and scan the QR code with Expo Go.

If the phone cannot reach the computer, run `npx expo start --tunnel`.

## Demo sign-in

| Name | Staff ID | PIN |
| --- | --- | --- |
| Ravi | W001 | 2580 |
| Arun | W002 | 2580 |
| Kumar | W003 | 2580 |
| Suresh | W004 | 2580 |

These are demonstration values, not security credentials. Ravi starts with three active orders, so that profile shows
the most. Suresh has none, which shows the empty state.

## Project structure

```text
app/                        Screens and navigation (Expo Router)
  (auth)/login              Profile and PIN
  (waiter)/(tabs)/          Tables, Orders, History, Profile
  (waiter)/table/[tableId]/ Menu and cart for a table's draft
  (waiter)/order/[id]/      Order details, bill and completion
src/
  components/               Reusable UI: common, auth, tables, menu, orders
  i18n/                     English and Tamil text
  features/                 Business rules and actions, without UI
    billing-simulation/     Prototype-only billing controls
  mocks/                    Waiters, tables, menu and seed orders
  services/                 Data-source interfaces and local mock implementation
  stores/                   Zustand stores and persistence
  theme/                    Colours, type, spacing
  hooks/  utils/  types/
tests/                      Business rules, brief scenarios, translations and UI journeys
```

### How state works

- **Orders are the source of truth.** Table status, dashboard counts, serving progress, totals and history are all
  calculated from orders. Nothing stores them separately, so they cannot disagree.
- **Drafts belong to tables.** Each table has at most one unsent cart, either for a new order or for another round.
- **Order changes run one at a time.** Rapid or repeated taps always act on the latest saved state.
- **Money is stored in integer paise.**

Business rules live in `src/features/orders/orderLogic.ts` as pure functions.

## Languages

The app runs in English and Tamil. The switch is on the sign-in screen and under **Profile > Language**. It takes effect
at once and is remembered on the device. English is the default.

- **Text:** `src/i18n/ta.ts` lists every English sentence with its Tamil translation. To correct the Tamil, edit the
  right-hand side. Keep values in braces, such as `{table}`, exactly as they are.
- **New text:** write `t('Your sentence')` in the component and add the same sentence to `ta.ts`. `npm run check` fails
  if the translation or one of its values is missing.
- **Names:** dishes, categories and waiters have a `nameTa` next to `name` in `src/mocks`. Without it the app shows the
  English name. Menu search accepts both.

The brand name, table numbers, item codes and notes typed by waiters are not translated.

## Replace the demo menu

Edit `src/mocks/menu.ts`:

1. Replace the entries in `mockMenuItems`. Codes must be unique, and prices are entered in rupees.
   Add the Tamil name of each dish.
2. To change categories, update `menuCategories` and the `MenuCategoryId` type in `src/types/index.ts`.
3. `src/mocks/orders.ts` refers to dishes by code. Update the codes used there too.
4. Run `npm run check`. `tests/menu.test.ts` asserts the size and filtering of the demo menu, so adjust it to match.

Then use **Reset Demo Data** in the app. Placed orders keep the name and price they were ordered with.

To replace the logo, edit `src/components/common/BrandMark.tsx` and the PNG files in `assets/images`.

## Payment and the GPay QR code

**Ready to Bill** opens the bill screen. After **Start Billing**, the waiter chooses Cash, GPay or Card, ticks that the money was received and closes
the order. The method is saved with the order and shown in its history.

GPay shows a UPI QR code with the order's total, generated on the device. It uses a dummy UPI ID (`manis@demo`) and is labelled
as a demo. To use the restaurant's own account, change `payee` in `src/features/billing-simulation/upiPayment.ts` and
adjust `tests/payment.test.ts` to match.

**With a real UPI ID, scanning the code asks the customer for real money.** The amount is the app's estimated total,
without taxes. The app cannot tell whether a payment arrived, so staff must check before confirming.

## Cleaning a table after payment

A paid table does not become available by itself. It shows **Bill Paid** until a waiter taps **Start Cleaning**, on the
completion screen or on the table. It then shows **Cleaning** until a waiter taps the table and chooses **Mark as
Available**. New orders are blocked until then. A fully cancelled order frees its table at once.

## Reset demo data

Open **Profile → Reset Demo Data** and confirm. This replaces all orders, drafts and history with the original dataset
and keeps the current sign-in and settings.

Demo data is seeded only on first launch. If saved data cannot be read, the app says so and offers to retry or restore
the demo data. It never overwrites the data silently.

## Prototype limitations

- Data stays on one device. Several waiters can sign in on it, but devices do not share orders.
- Billing is simulated. No bill, tax or receipt is produced, and payments are recorded by hand, not verified.
- Totals are estimates without taxes or service charges.
- The PIN check is local and provides no real security.
- Sold-out status comes from the menu file and cannot be changed in the app.
- Orders cannot be moved, split or merged between tables.

## Future backend integration

Screens never access a data source directly. To connect a real backend:

1. Implement the interfaces in `src/services/types.ts` (authentication, menu, tables, orders).
2. Switch the export in `src/services/index.ts` from `mockServices` to the new implementation.
3. Delete `src/features/billing-simulation`, the `BillingSimulationService` interface, and the `bill` and `complete`
   screens in `app/(waiter)/order/[id]`. **Start Cleaning** is also available from the table itself. Then remove `openBill` and its button from `index.tsx` in that folder.

Still to be designed at that point: the API contract, real authentication, live updates between devices, offline sync
and conflict handling, kitchen tickets, and idempotent submission on the server. Each order round already carries a
unique `draftId` that can serve as the idempotency key.

When the shape of saved data changes, raise `STORAGE_VERSION` in `src/stores/persistence.ts` and add a migration there.
