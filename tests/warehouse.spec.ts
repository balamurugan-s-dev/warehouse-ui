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

const API_BASE_URL = (
  process.env.API_BASE_URL ??
  process.env.VITE_API_BASE_URL ??
  'http://127.0.0.1:8000/api'
).replace(/\/$/, '');

async function loginAs(page: Page, username: string, password: string) {
  await page.goto('/login');
  await page.getByLabel(/username/i).fill(username);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: /sign in|login/i }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole('heading', { name: /warehouse map/i }),
  ).toBeVisible();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test.describe('Warehouse Management System E2E', () => {
  test('shows an error for invalid login credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/username/i).fill(ADMIN_USER);
    await page.getByRole('textbox', { name: 'Password' }).fill('incorrect-password');
    await page.getByRole('button', { name: /sign in|login/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('shows the 5×5 warehouse grid and A1 transfer point', async ({
    page,
  }) => {
    await loginAs(page, ADMIN_USER, ADMIN_PASS);

    await expect(page.getByRole('gridcell')).toHaveCount(25);
    await expect(
      page.getByRole('gridcell', { name: /A1.*transfer/i }),
    ).toBeVisible();
  });

  test('technician can load and unload a pallet', async ({ page }) => {
    await loginAs(page, TECH_USER, TECH_PASS);

    const uniqueSuffix = Date.now().toString().slice(-6);
    const palletNum = `PLT-E2E-${uniqueSuffix}`;
    const barcode = `BC-E2E-${uniqueSuffix}`;

    await page.getByRole('button', { name: 'Load Pallet' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByLabel('Pallet Number').fill(palletNum);
    await page.getByLabel('Barcode').fill(barcode);
    await page.getByLabel('Item / Product Name').fill('Playwright Test Item');
    await page.getByLabel('Quantity').fill('42');

    await page.getByLabel('Destination Location').click();
    const firstOption = page.getByRole('option').first();
    const chosenLocation = (await firstOption.textContent())?.trim() ?? '';

    expect(chosenLocation).toMatch(/^[A-E][1-5]$/);
    await firstOption.click();

    await page.getByRole('button', { name: 'Load Pallet' }).click();
    await expect(page.getByText('Pallet loaded successfully!')).toBeVisible();

    const occupiedCell = page.getByRole('gridcell', {
      name: `${chosenLocation} Occupied`,
    });
    await expect(occupiedCell).toBeVisible();
    await occupiedCell.click();

    await expect(page.getByText(palletNum)).toBeVisible();

    // The first click opens the unload confirmation; the second confirms it.
    await page.getByRole('button', { name: 'Unload' }).click();
    await page.getByRole('button', { name: 'Unload' }).click();

    await expect(page.getByText('Pallet unloaded successfully!')).toBeVisible();
    await expect(
      page.getByRole('gridcell', { name: `${chosenLocation} Free` }),
    ).toBeVisible();
  });

  test('auditor can view the dashboard but cannot load pallets or manage users', async ({
    page,
    request,
  }) => {
    await loginAs(page, AUDITOR_USER, AUDITOR_PASS);

    // The UI should hide the load action from auditors.
    await expect(
      page.getByRole('button', { name: 'Load Pallet' }),
    ).toHaveCount(0);

    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(
      page.getByRole('heading', { name: 'Auditor Dashboard' }),
    ).toBeVisible();
    await expect(page.getByText('7-Day Occupancy History')).toBeVisible();

    // The UI should redirect auditors away from user management.
    await page.goto('/users');
    await expect(page).toHaveURL(/\/$/);

    // Also check that the API refuses these actions for an auditor.
    const loginResponse = await request.post(`${API_BASE_URL}/auth/login/`, {
      data: {
        username: AUDITOR_USER,
        password: AUDITOR_PASS,
      },
    });
    expect(loginResponse.ok()).toBeTruthy();

    const loginData = await loginResponse.json();
    const auditorToken = loginData.token as string;

    const headers = {
      Authorization: `Token ${auditorToken}`,
    };

    const usersResponse = await request.get(`${API_BASE_URL}/users/`, {
      headers,
    });
    expect(usersResponse.status()).toBe(403);

    // An empty body is enough here: permission should reject the request first.
    const loadResponse = await request.post(
      `${API_BASE_URL}/warehouse/load/`,
      {
        headers,
        data: {},
      },
    );
    expect(loadResponse.status()).toBe(403);
  });

  test('shuttle page shows identifier, status, and battery level', async ({
    page,
  }) => {
    await loginAs(page, TECH_USER, TECH_PASS);

    await page.getByRole('link', { name: 'Shuttle' }).click();
    await expect(page).toHaveURL(/\/shuttle/);
    await expect(
      page.getByRole('heading', { name: 'Shuttle Status' }),
    ).toBeVisible();

    await expect(page.getByText('SH-001')).toBeVisible();
    await expect(page.getByText(/idle|moving|charging|error/i)).toBeVisible();

    const batteryText = await page.getByText(/\d+%/).textContent();
    expect(batteryText).not.toBeNull();

    const battery = Number(batteryText?.match(/\d+/)?.[0]);
    expect(battery).toBeGreaterThanOrEqual(0);
    expect(battery).toBeLessThanOrEqual(100);
  });

  test('admin can access user management and see all three demo users', async ({
    page,
  }) => {
    await loginAs(page, ADMIN_USER, ADMIN_PASS);

    await page.getByRole('link', { name: 'Users' }).click();
    await expect(page).toHaveURL(/\/users/);
    await expect(
      page.getByRole('heading', { name: 'User Management' }),
    ).toBeVisible();

    const table = page.getByRole('table');
    await expect(table).toContainText(ADMIN_USER);
    await expect(table).toContainText(AUDITOR_USER);
    await expect(table).toContainText(TECH_USER);
  });
});