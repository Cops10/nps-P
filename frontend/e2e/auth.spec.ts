import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?auth=login');
  });

  test('should display login form', async ({ page }) => {
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Mot de passe')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.getByRole('button', { name: 'Se connecter' }).click();
    
    await expect(page.getByText('Email requis')).toBeVisible();
    await expect(page.getByText('Minimum 6 caractères')).toBeVisible();
  });

  test('should show validation error for invalid email', async ({ page }) => {
    await page.getByLabel('Email').fill('invalid-email');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    
    await expect(page.getByText('Email invalide')).toBeVisible();
  });

  test('should navigate to register modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    
    await expect(page).toHaveURL(/\?auth=register/);
    await expect(page.getByRole('heading', { name: 'Créer un compte' })).toBeVisible();
  });

  test('should show loading state during login attempt', async ({ page }) => {
    // Mock API call pour simuler un délai
    await page.route('**/api/v1/auth/login', async route => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ access_token: 'mock-token' })
      });
    });

    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Mot de passe').fill('password123');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    
    await expect(page.getByText('Chargement...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });

  test('should handle login error', async ({ page }) => {
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' })
      });
    });

    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Mot de passe').fill('wrongpassword');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    
    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible();
  });
});

test.describe('Registration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?auth=register');
  });

  test('should display registration form', async ({ page }) => {
    await expect(page.getByLabel('Prénom')).toBeVisible();
    await expect(page.getByLabel('Nom')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Mot de passe')).toBeVisible();
    await expect(page.getByLabel('Confirmer le mot de passe')).toBeVisible();
    await expect(page.getByRole('button', { name: "Créer mon compte" })).toBeVisible();
  });

  test('should show validation error for password mismatch', async ({ page }) => {
    await page.getByLabel('Prénom').fill('John');
    await page.getByLabel('Nom').fill('Doe');
    await page.getByLabel('Email').fill('john@example.com');
    await page.getByLabel('Mot de passe').fill('password123');
    await page.getByLabel('Confirmer le mot de passe').fill('differentpassword');
    await page.getByRole('button', { name: "Créer mon compte" }).click();
    
    await expect(page.getByText('Les mots de passe ne correspondent pas')).toBeVisible();
  });

  test('should navigate to login modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Se connecter' }).click();
    
    await expect(page).toHaveURL(/\?auth=login/);
    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
  });
});

test.describe('Landing Page', () => {
  test('should display landing page content', async ({ page }) => {
    await page.goto('/');
    
    await expect(page.getByRole('heading', { name: /Bienvenue sur P/ })).toBeVisible();
    await expect(page.getByText('Réseau social éducatif')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  });

  test('should navigate to register from landing page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    await expect(page).toHaveURL(/\?auth=register/);
  });

  test('should navigate to login from landing page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page).toHaveURL(/\?auth=login/);
  });
});
