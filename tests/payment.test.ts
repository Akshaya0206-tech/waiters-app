import { buildUpiLink, isDemoPayee } from '@/features/billing-simulation/upiPayment';

describe('GPay QR contents', () => {
  const order = { number: 42, tableId: 'T05' };

  it('asks for the exact total and names the order', () => {
    expect(buildUpiLink(order, 59000)).toBe(
      "upi://pay?pa=manis@demo&pn=Mani's%20Restaurant&am=590.00&cu=INR&tn=Order%200042%20Table%20T05",
    );
  });

  it('keeps paise exact and never groups digits', () => {
    expect(buildUpiLink(order, 1234505)).toContain('&am=12345.05&');
    expect(buildUpiLink(order, 110)).toContain('&am=1.10&');
  });

  it('is marked as a demo until a real UPI ID is set', () => {
    expect(isDemoPayee()).toBe(true);
  });
});
