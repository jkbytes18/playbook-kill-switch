import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { downloads } from '../../src/data/downloads.ts';

const paths = {
  pt: { notifications: '/notificacoes', messages: '/comunicacao-clientes', templates: '/modelos' },
  en: { notifications: '/en/notifications', messages: '/en/client-communication', templates: '/en/templates' },
} as const;

for (const lang of ['pt', 'en'] as const) {
  test(`PB-5 the ${lang} notification page starts with the clocks and separates duties from practice`, async ({ page }) => {
    await page.goto(paths[lang].notifications);
    await expect(page.locator('main section').first()).toHaveAttribute('id', 'relogios');
    await expect(page.locator('.deadlines > li')).toHaveCount(12);
    await expect(page.locator('.limit').first()).toHaveText(lang === 'pt' ? '15 minutos' : '15 minutes');
    await expect(page.locator('#deveres-legais .groups > li')).toHaveCount(8);
    await expect(page.locator('#deveres-legais .groups h3 .label-legalDuty')).toHaveCount(8);
    await expect(page.locator('#boas-praticas .groups > li')).toHaveCount(13);
    await expect(page.locator('#boas-praticas .label-legalDuty')).toHaveCount(0);
    await expect(page.locator('#n-bdm-pagamentos')).toContainText('snp_incidentes@bancomoc.mz');
  });

  test(`CC-7 the ${lang} client page has every format for every situation`, async ({ page }) => {
    await page.goto(paths[lang].messages);
    for (const id of ['suspensao', 'parcial', 'sem-novidades', 'reposto', 'clientes-afectados']) {
      await expect(page.locator(`#${id} details.message`)).toHaveCount(lang === 'pt' ? 7 : 6);
      await expect(page.locator(`#${id} .questions dt`)).toHaveCount(3);
      expect((await page.locator(`#${id}-sms`).textContent() ?? '')).not.toMatch(/[^ -~]/);
    }
  });

  test(`PB-6 SEC-1 every ${lang} template opens, downloads and matches its published hash`, async ({ page, request }) => {
    await page.goto(paths[lang].templates);
    const files = downloads.filter((d) => d.lang === lang);
    await expect(page.locator('a[download]')).toHaveCount(files.length);
    const hashes = await page.locator('#verificar').textContent() ?? '';
    for (const { file } of files) {
      const answer = await request.get(`/downloads/${file}`);
      expect(answer.status()).toBe(200);
      expect(hashes, file).toContain(createHash('sha256').update(await answer.body()).digest('hex'));
    }
  });
}

test('PB-6 a template is saved under its own name', async ({ page }) => {
  await page.goto('/modelos');
  const wait = page.waitForEvent('download');
  await page.locator('#m-outage-report a[download]').click();
  const file = await wait;
  expect(file.suggestedFilename()).toBe('reporte-indisponibilidade-pagamentos.docx');
  expect(readFileSync(await file.path()).subarray(0, 2).toString()).toBe('PK');
});

test('CC-7 the copy button copies exactly the text shown', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/comunicacao-clientes');
  await page.locator('#suspensao-sms ~ .copy-row button').click();
  await expect(page.locator('#suspensao-sms ~ .copy-row .copy-state')).toHaveText('Copiado.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe('[INSTITUICAO]: suspendemos temporariamente [SERVICO] por precaucao. Use [CANAIS DISPONIVEIS]. Nova informacao ate as [HORA].');
});

test('CC-7 if copying is refused, the text is selected instead', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }); });
  await page.goto('/modelos');
  await page.locator('#m-staff-alert .message summary').click();
  await page.locator('#m-staff-alert button').click();
  await expect(page.locator('#m-staff-alert .copy-state')).toContainText('copie-o à mão');
  expect(await page.evaluate(() => String(getSelection()))).toContain('Colegas,');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('CC-7 the messages can still be read and the buttons that would not work are hidden', async ({ page }) => {
    await page.goto('/comunicacao-clientes');
    await expect(page.locator('#suspensao-sms')).toBeVisible();
    await expect(page.locator('button[data-copy]').first()).toBeHidden();
  });
});

test('REP-10 the alert page now links to the notifications', async ({ page }) => {
  await page.goto('/reportar');
  await expect(page.locator('.privacy-note a[href="/notificacoes"]')).toBeVisible();
});
