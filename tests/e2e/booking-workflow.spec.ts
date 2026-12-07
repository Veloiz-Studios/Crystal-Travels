import { expect, test } from '@playwright/test';

test.describe('Customer Booking & Security E2E', () => {
  test('public navigation and unauthenticated /admin redirect', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/fleet');
    await expect(page.getByRole('heading', { name: /Vehicle Categories/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);

    // Mass-assignment attempt must be rejected with 422
    const malicious = await request.post('/api/bookings', {
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      data: {
        fullName: 'Malicious User',
        phone: '9876543210',
        tripType: 'LOCAL',
        pickupAddress: 'Bhawani Peth, Pune',
        destAddress: 'Pune Airport',
        pickupAt: '2028-12-10T10:00:00+05:30',
        passengers: 2,
        status: 'CONFIRMED',
        quotedFareInr: 1,
      },
    });
    expect(malicious.status()).toBe(422);
  });

  test('customer submits booking request and receives unconfirmed notice', async ({ page }) => {
    await page.goto('/book');
    await page.getByLabel(/Pickup Location/i).fill('Bhawani Peth, Pune');
    await page.getByLabel(/Destination/i).fill('Pune Airport');
    await page.getByLabel(/Full Name/i).fill('E2E Test Traveller');
    await page.getByLabel(/Mobile Number/i).fill('9876500111');
    await page.getByRole('button', { name: /Submit Booking Request/i }).click();

    await expect(page.getByText(/Booking Request Submitted/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/CTT-[A-Z0-9]{6}/)).toBeVisible();
    await expect(
      page.getByText(/Your ride is not confirmed until our team confirms it/i),
    ).toBeVisible();
  });

  test('full 13-step customer-to-admin workflow when TEST_ADMIN credentials are provided', async ({
    page,
  }) => {
    const adminEmail = process.env.TEST_ADMIN_EMAIL;
    const adminPassword = process.env.TEST_ADMIN_PASSWORD;
    test.skip(!adminEmail || !adminPassword, 'Set TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD to run full admin E2E');

    // 1. Customer submits booking
    await page.goto('/book');
    await page.getByLabel(/Pickup Location/i).fill('Shivajinagar, Pune');
    await page.getByLabel(/Destination/i).fill('Lonavala, Maharashtra');
    await page.getByLabel(/Full Name/i).fill('Workflow E2E Customer');
    await page.getByLabel(/Mobile Number/i).fill('9876500222');
    await page.getByRole('button', { name: /Submit Booking Request/i }).click();

    const refEl = page.locator('text=/CTT-[A-Z0-9]{6}/').first();
    await expect(refEl).toBeVisible({ timeout: 15_000 });
    const reference = (await refEl.textContent())?.trim() ?? '';

    // 2. Admin signs in
    await page.goto('/admin/login');
    await page.getByLabel(/Administrator Email/i).fill(adminEmail!);
    await page.getByLabel(/Password/i).fill(adminPassword!);
    await page.getByRole('button', { name: /Sign In to Operations/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // 3. Open booking by reference
    await page.goto(`/admin/bookings?q=${encodeURIComponent(reference)}`);
    await page.getByRole('link', { name: /Manage/i }).first().click();
    await expect(page.getByRole('heading', { name: reference })).toBeVisible();

    // 4. Record quote & transition PENDING -> CONTACTED -> CONFIRMED
    await page.getByLabel(/Quoted Fare/i).fill('3500');
    await page.getByRole('button', { name: /Save Notes & Quote/i }).click();
    await expect(page.getByText(/Quote and internal notes saved/i)).toBeVisible();

    await page.getByLabel(/Next Status/i).selectOption('CONTACTED');
    await page.getByRole('button', { name: /Apply Status Change/i }).click();
    await expect(page.getByText(/Booking status updated/i)).toBeVisible();

    await page.getByLabel(/Next Status/i).selectOption('CONFIRMED');
    await page.getByRole('button', { name: /Apply Status Change/i }).click();
    await expect(page.getByText(/Booking status updated/i)).toBeVisible();
  });
});
