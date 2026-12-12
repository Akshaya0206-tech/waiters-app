/** Journeys through the real screens and router. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { ta } from '@/i18n/ta';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import { usePreferencesStore } from '@/stores/preferencesStore';

jest.setTimeout(60_000);

// Every control has an accessibility label, and label queries are much faster than roles.
const button = (name: string | RegExp) => screen.findByLabelText(name, undefined, { timeout: 5000 });
const press = async (name: string | RegExp) => {
  await fireEvent.press(await button(name));
};

async function enterPin(pin: string) {
  for (const digit of pin) await press(digit);
}

async function launch() {
  await renderRouter('./app', { initialUrl: '/' });
  await screen.findByText('Welcome back!', undefined, { timeout: 5000 });
  // The splash covers the first screen briefly.
  await waitFor(() => expect(screen.queryByText('Seamless service. Every table.')).toBeNull(), { timeout: 5000 });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  useAuthStore.setState({ session: null });
  useCartStore.setState({ drafts: {} });
  useOrderStore.setState({ orders: [], seeded: false });
  usePreferencesStore.setState({ language: 'en' });
  await AsyncStorage.clear();
});

it('rejects a wrong PIN, then takes, delivers and completes an order', async () => {
  await launch();

  await press(/Ravi/);
  await enterPin('1234');
  expect(await screen.findByText('Incorrect PIN. Please try again.')).toBeTruthy();
  await enterPin('2580');
  expect(await button(/Table T05, 4 seats, Available/)).toBeTruthy();

  // Take the reference order.
  await press(/Table T05/);
  await press('Lunch');
  await press('View Lunch Menu');
  expect(screen.queryByText('Parotta')).toBeNull();
  expect(await button('Review Order')).toBeDisabled();
  await press('Add Chicken Biryani');
  await press('Increase Chicken Biryani');
  await press('Add Chicken 65');
  await fireEvent.changeText(screen.getByPlaceholderText('Search dish or item code...'), 'lime ju');
  await press('Add Lime Juice');
  await press('Increase Lime Juice');
  expect(screen.getByText('₹590')).toBeTruthy();
  await press('Review Order');
  await press('Place Order');
  expect(await screen.findByText('Order placed successfully — Demo Mode.')).toBeTruthy();
  expect(await screen.findByText('5 items remaining before billing.', undefined, { timeout: 5000 })).toBeTruthy();
  expect(useOrderStore.getState().orders.filter((order) => order.tableId === 'T05')).toHaveLength(1);

  // Partial, then complete delivery.
  await press('Increase served Chicken Biryani');
  expect(await screen.findByText('1/2 Served — Partially Served')).toBeTruthy();
  expect(await button('Ready to Bill')).toBeDisabled();
  for (const dish of ['Chicken Biryani', 'Chicken 65', 'Lime Juice']) {
    await press(`${dish}, all served`);
  }
  expect(await screen.findByText('All dishes have been served.')).toBeTruthy();
  expect(await button('Ready to Bill')).toBeEnabled();

  // Bill and release the table.
  await press('Ready to Bill');
  // Every step leads to the next without going back.
  await press('Mark Ready & Open Bill');
  expect(await screen.findByText('Bill · Table T05', undefined, { timeout: 5000 })).toBeTruthy();
  await press('Start Billing');
  const close = 'Complete Bill & Close Order';
  expect(await button(close)).toBeDisabled();
  await press('GPay');
  expect(await button('Payment QR code for ₹590')).toBeTruthy();
  await press('₹590 received by GPay');
  expect(await button(close)).toBeEnabled();
  // Switching method needs a fresh confirmation and removes the QR.
  await press('Cash');
  expect(screen.queryByLabelText(/Payment QR code/)).toBeNull();
  expect(await button(close)).toBeDisabled();
  await press('₹590 received in cash');
  await press(close);
  expect(await screen.findByText('Order completed', undefined, { timeout: 5000 })).toBeTruthy();
  expect(screen.getByText('Cash')).toBeTruthy();

  // Clean the table, then make it available.
  await press('Start Cleaning');
  await press(/Table T05, 4 seats, Cleaning/);
  await press('Mark as Available');
  expect(await button(/Table T05, 4 seats, Available/)).toBeTruthy();
});

it('opens the existing order of an occupied table instead of starting a new one', async () => {
  await launch();
  await press(/Ravi/);
  await enterPin('2580');
  await press(/Table T06, 4 seats, Serving/);
  expect(await screen.findByText('Order #0039')).toBeTruthy();
  expect(screen.queryByText('Start New Order')).toBeNull();
  expect(await screen.findByText('1/2 Served — Partially Served')).toBeTruthy();
});

it('shows who handles each table, and lets the waiter leave a bill and resume it', async () => {
  await launch();
  await press(/Ravi/);
  await enterPin('2580');
  expect(await button(/Table T09, 6 seats, Billing.*handled by Arun/)).toBeTruthy();
  expect(await button(/Table T05, 4 seats, Available$/)).toBeTruthy();

  await press(/Table T04, 6 seats, Ready to Bill.*handled by you/);
  await press('Go to Bill');
  await press('Start Billing');
  expect(await button('Complete Bill & Close Order')).toBeDisabled();
  await press('All tables');
  await press(/Table T04, 6 seats, Billing/);
  await press('Take Payment');
  expect(await button('GPay')).toBeTruthy();
});

it('switches the whole app to Tamil on sign-in and back from the profile', async () => {
  await launch();
  await press('தமிழ்');
  expect(await screen.findByText(ta['Welcome back!'])).toBeTruthy();
  expect(screen.queryByText('Select your profile to start serving.')).toBeNull();

  await press(/ரவி/);
  await enterPin('2580');
  expect(await button(new RegExp(`T05.*${ta['Available']}`))).toBeTruthy();

  await fireEvent.press(screen.getAllByText(ta['Profile'])[0]!);
  expect(await screen.findByText(ta['Large text'])).toBeTruthy();
  await press('English');
  expect(await screen.findByText('Large text')).toBeTruthy();
});
