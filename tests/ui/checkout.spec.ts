import { test, expect } from './fixtures';

test.describe('Shopping and checkout', () => {
  test('completes a purchase end to end @smoke', async ({ loggedIn, checkoutPage }) => {
    await loggedIn.addToCart('sauce-labs-backpack');
    await loggedIn.addToCart('sauce-labs-bike-light');
    await expect(loggedIn.cartBadge).toHaveText('2');

    await loggedIn.openCart();
    await expect(checkoutPage.cartItems).toHaveCount(2);

    await checkoutPage.startCheckout();
    await checkoutPage.fillCustomer({ firstName: 'Orlando', lastName: 'QA', postalCode: '80010-000' });

    // Business rule: item total must equal the sum of the products added
    expect(await checkoutPage.getItemTotal()).toBeCloseTo(29.99 + 9.99, 2);

    await checkoutPage.finish();
  });

  test('requires customer data before continuing', async ({ loggedIn, checkoutPage }) => {
    await loggedIn.addToCart('sauce-labs-onesie');
    await loggedIn.openCart();
    await checkoutPage.startCheckout();
    await checkoutPage.continueButton.click();
    await expect(checkoutPage.error).toContainText('First Name is required');
  });

  test('sorts products by price, low to high', async ({ loggedIn }) => {
    await loggedIn.sortBy('lohi');
    const prices = await loggedIn.getPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts products by price, high to low', async ({ loggedIn }) => {
    await loggedIn.sortBy('hilo');
    const prices = await loggedIn.getPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
});
