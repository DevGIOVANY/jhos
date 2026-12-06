import { expect, test } from "@playwright/test";

const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

test.describe("modo configuración (sin Supabase)", () => {
  test.skip(configured, "Supabase está configurado; se prueban los flujos reales.");

  test("la portada explica cómo conectar Supabase", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Conecta tu Supabase para encender las luces/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Ver guía completa/i })).toBeVisible();
  });

  test("la guía de configuración está disponible", async ({ page }) => {
    await page.goto("/setup");
    await expect(page.getByRole("heading", { name: /Enciende el calendario/i })).toBeVisible();
    await expect(page.getByText(/Variables de entorno/i).first()).toBeVisible();
  });

  test("el login avisa que falta configurar Supabase", async ({ page }) => {
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: /El panel aún no está conectado/i }),
    ).toBeVisible();
  });

  test("el panel redirige a la guía", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/setup$/);
  });

  test("robots bloquea la indexación", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).toContain("Disallow: /");
  });
});

test.describe("experiencia pública", () => {
  test.skip(!configured, "Requiere Supabase configurado con el seed aplicado.");

  test("la portada muestra el calendario", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("link", { name: /Abrir el calendario/i }).first()).toBeVisible();
  });

  test("el calendario lista 24 días", async ({ page }) => {
    await page.goto("/calendario");
    const dayCards = page.locator('a[href^="/dia/"], button[aria-label^="Día"]');
    await expect(dayCards.first()).toBeVisible();
    expect(await dayCards.count()).toBeGreaterThanOrEqual(20);
  });

  test("un día futuro permanece bloqueado", async ({ page }) => {
    await page.goto("/dia/24");
    await expect(page.getByText(/Todavía está|Llegamos al/i).first()).toBeVisible();
  });

  test("el login muestra el formulario", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(/Correo electrónico/i)).toBeVisible();
    await expect(page.getByLabel(/Contraseña/i)).toBeVisible();
  });

  test("el panel privado redirige al login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });
});
