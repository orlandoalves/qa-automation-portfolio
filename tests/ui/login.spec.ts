import { test, expect, USERS, PASSWORD } from './fixtures';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('valid user reaches the product list @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked out user sees a clear error', async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  // Data-driven negative cases
  const invalidCases = [
    { name: 'empty username', user: '', pass: PASSWORD, error: 'Username is required' },
    { name: 'empty password', user: USERS.standard, pass: '', error: 'Password is required' },
    { name: 'wrong password', user: USERS.standard, pass: 'wrong', error: 'do not match any user' },
  ];

  for (const c of invalidCases) {
    test(`rejects login with ${c.name}`, async ({ loginPage, page }) => {
      await loginPage.login(c.user, c.pass);
      await loginPage.expectError(c.error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }
});
