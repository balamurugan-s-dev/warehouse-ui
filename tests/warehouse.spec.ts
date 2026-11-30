import { test, expect, type Page } from '@playwright/test';

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}
const ADMIN_USER = requiredEnv('EVAL_ADMIN_USERNAME');
const ADMIN_PASS = requiredEnv('EVAL_ADMIN_PASSWORD');
const AUDITOR_USER = requiredEnv('EVAL_AUDITOR_USERNAME');
const AUDITOR_PASS = requiredEnv('EVAL_AUDITOR_PASSWORD');
const TECH_USER = requiredEnv('EVAL_TECHNICIAN_USERNAME');
const TECH_PASS = requiredEnv('EVAL_TECHNICIAN_PASSWORD');

async function loginAs(page: Page, username: string, password: string) {
  await page.goto('/login');
  await page.getByLabel(/^Username/).fill(username);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Warehouse Map' })).toBeVisible();
}

test.describe('Warehouse Management System E2E', () => {
  test('shows error on invalid login credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/^Username/).fill('nonexistent_user');
    await page.getByLabel(/^Password/).fill('wrong_password_123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('displays 5x5 warehouse grid with A1 transfer point', async ({ page }) => {
    await loginAs(page, ADMIN_USER, ADMIN_PASS);
    const grid = page.getByRole('grid', { name: 'Warehouse storage grid' });
    await expect(grid).toBeVisible();
    await expect(grid.getByRole('gridcell')).toHaveCount(25);
    await expect(grid.getByRole('gridcell', { name: 'A1 Transfer Point' })).toBeVisible();
  });

  test('technician can load and unload a pallet', async ({ page }) => {
    await loginAs(page, TECH_USER, TECH_PASS);

    const uniqueSuffix = Date.now().toString().slice(-6);
    const palletNum = `PLT-E2E-${uniqueSuffix}`;
    const barcode = `BC-E2E-${uniqueSuffix}`;

    // Open Load dialog
    await page.getByRole('button', { name: 'Load Pallet' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByLabel('Pallet Number').fill(palletNum);
    await page.getByLabel('Barcode').fill(barcode);
    await page.getByLabel('Item / Product Name').fill('Playwright Test Item');
    await page.getByLabel('Quantity').fill('42');

    // Select first available free location
    await page.getByLabel('Destination Location').click();
    const firstOption = page.getByRole('option').first();
    const chosenLocation = (await firstOption.textContent())?.trim() || '';
    expect(chosenLocation).toMatch(/^[A-E][1-5]$/);
    await firstOption.click();

    await page.getByRole('button', { name: 'Load Pallet' }).click();
    await expect(page.getByText('Pallet loaded successfully!')).toBeVisible();

    // Verify location is now occupied and open details
    const cell = page.getByRole('gridcell', { name: `${chosenLocation} Occupied` });
    await expect(cell).toBeVisible();
    await cell.click();

    await expect(page.getByText(palletNum)).toBeVisible();
    await page.getByRole('button', { name: 'Unload' }).click();
    await page.getByRole('button', { name: 'Unload' }).click();
    await expect(page.getByText('Pallet unloaded successfully!')).toBeVisible();
    await expect(page.getByRole('gridcell', { name: `${chosenLocation} Free` })).toBeVisible();
  });

  test('auditor can view dashboard but cannot load pallets or manage users', async ({ page }) => {
    await loginAs(page, AUDITOR_USER, AUDITOR_PASS);

    // Load FAB should not be visible to auditor
    await expect(page.getByRole('button', { name: 'Load Pallet' })).toHaveCount(0);

    // Navigate to Dashboard
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: 'Auditor Dashboard' })).toBeVisible();
    await expect(page.getByText('7-Day Occupancy History')).toBeVisible();

    // Direct navigation to /users should redirect to /
    await page.goto('/users');
    await expect(page).toHaveURL(/\/$/);
  });

  test('shuttle status page displays shuttle identifier, status, and battery', async ({ page }) => {
    await loginAs(page, TECH_USER, TECH_PASS);
    await page.getByRole('link', { name: 'Shuttle' }).click();
    await expect(page).toHaveURL(/\/shuttle/);
    await expect(page.getByRole('heading', { name: 'Shuttle Status' })).toBeVisible();
    await expect(page.getByText('SH-001')).toBeVisible();
    await expect(page.getByText(/\d+%/)).toBeVisible();
  });

  test('admin can access user management and see demo users', async ({ page }) => {
    await loginAs(page, ADMIN_USER, ADMIN_PASS);
    await page.getByRole('link', { name: 'Users' }).click();
    await expect(page).toHaveURL(/\/users/);
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
    const table = page.getByRole('table');
    await expect(table.getByRole('cell', { name: new RegExp(`^${ADMIN_USER}(\\s+You)?$`) })).toBeVisible();
    await expect(table.getByRole('cell', { name: AUDITOR_USER, exact: true })).toBeVisible();
    await expect(table.getByRole('cell', { name: TECH_USER, exact: true })).toBeVisible();
  });
});
