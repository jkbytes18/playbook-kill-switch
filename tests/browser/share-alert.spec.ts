import { expect, test, type Page } from '@playwright/test';

const fill = async (page: Page) => {
  await page.locator('#a-institution').fill('Instituição Teste');
  await page.locator('#a-type').selectOption({ index: 1 });
};
const text = (page: Page) => page.locator('#a-text');
const message = (page: Page) => page.locator('#a-message');

for (const [path, start, end, short] of [
  ['/reportar', 'Este sítio não guarda nem recebe a informação que escrever aqui. O alerta é criado apenas no seu dispositivo e só é partilhado quando o enviar.', 'Não substitui a notificação obrigatória ao Banco de Moçambique, ao CSIRT sectorial ou ao CSIRT Nacional.', 'Nada é guardado neste sítio'],
  ['/en/share-alert', 'This site does not store or receive the information you type here. The alert is created only on your device and is shared only when you send it.', 'It does not replace mandatory notification to Banco de Moçambique, the sector CSIRT or the National CSIRT.', 'Nothing is stored on this site'],
] as const) {
  test(`REP-9 REP-10 ${path}: the notice is above the form, cannot be closed and links to the channels`, async ({ page }) => {
    await page.goto(path);
    const note = page.locator('.privacy-note');
    await expect(note).toBeVisible();
    await expect(note.locator('p')).toHaveText(new RegExp(`^${start.replaceAll('.', '\\.')}.*${end.replaceAll('.', '\\.')}$`));
    await expect(note.locator('button, summary, input')).toHaveCount(0);
    expect(await note.evaluate((n) => !!(n.compareDocumentPosition(document.querySelector('#alert-tool') as Node) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await expect(page.locator('#partilhar .short-note')).toContainText(short);
    await note.locator('a[href="#canais"]').click();
    await expect(page.locator('#canais')).toBeInViewport();
    await expect(page.locator('#canais')).toContainText('snp_incidentes@bancomoc.mz');
  });
}

test('REP-2 the preview follows every field', async ({ page }) => {
  await page.goto('/reportar');
  await fill(page);
  await page.locator('input[name=severity][value="2"]').check();
  await page.locator('input[name=status][value="1"]').check();
  await page.locator('#a-when').fill('2026-12-23T08:30');
  await page.locator('#a-tlp').selectOption('TLP:GREEN');
  await page.locator('#a-what').fill('Resumo do caso');
  await page.locator('#a-affected').fill('Canal móvel');
  await page.locator('#a-interface').selectOption('core-banking');
  await expect(page.locator('#a-endpoint')).toHaveValue('internal');
  await expect(page.locator('#a-activated')).toBeDisabled();
  await page.locator('#a-level').selectOption('N3');
  await page.locator('#a-activated').fill('2026-12-23T08:40');
  await page.locator('#a-iocs').fill('http://mau.example\n203.0.113.9');
  await page.locator('#a-chips button').first().click();
  await page.locator('#a-contact').fill('Responsável de turno');
  await page.locator('#a-phone').fill('+258 84 000 0000');
  for (const s of ['VERDE', 'Instituição Teste | 23/12/2026 08:30', 'TLP:GREEN', 'Resumo do caso', 'Canal móvel', 'Core banking, interna', 'N3 (Canal ou segmento de rede), activado em 23/12/2026 08:40', 'Contido', 'hxxp[:]//mau[.]example', '203[.]0[.]113[.]9', 'Bloquear os IOCs', 'Responsável de turno, +258 84 000 0000']) await expect(text(page)).toContainText(s);
  await page.locator('input[name=lang][value=en]').check();
  for (const s of ['CSIRT ALERT: GREEN', 'Contained', 'Core banking, internal', 'N3 (Channel or network segment), activated on']) await expect(text(page)).toContainText(s);
  await expect(page.locator('#a-institution')).toHaveValue('Instituição Teste');
  await page.locator('#a-drill').check();
  await expect(text(page)).toContainText('*EXERCISE*');
  await page.locator('#a-level').selectOption('none');
  await expect(page.locator('#a-activated')).toHaveValue('');
});

test('REP-2 missing fields and card numbers stop the alert, and the message says which field', async ({ page }) => {
  await page.goto('/reportar');
  await page.locator('#a-copy').click();
  await expect(message(page)).toContainText('Falta preencher: Instituição, Tipo de incidente.');
  await expect(page.locator('#a-institution')).toBeFocused();
  await expect(page.locator('#a-institution')).toHaveAttribute('aria-invalid', 'true');
  await fill(page);
  await page.locator('#a-phone').fill('4111 1111 1111 1111');
  await expect(message(page)).toContainText('número de cartão');
  await expect(message(page)).toContainText('Telefone');
  await page.locator('#a-save').click();
  await expect(page.locator('#a-phone')).toBeFocused();
  await page.locator('#a-phone').fill('');
  await page.locator('#a-affected').fill('10.1.2.3');
  await expect(message(page)).toContainText('endereço interno');
  const download = page.waitForEvent('download');
  await page.locator('#a-save').click();
  expect((await download).suggestedFilename()).toBe('alerta.png');
});

test('OA-8 TLP:RED needs a confirmation, and forgets it when the TLP changes', async ({ page }) => {
  await page.goto('/reportar');
  await fill(page);
  await expect(page.locator('#a-red-row')).toBeHidden();
  await page.locator('#a-tlp').selectOption('TLP:RED');
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.locator('#a-save').click();
  await expect(message(page)).toContainText('Confirme primeiro');
  await expect(page.locator('#a-red')).toBeFocused();
  expect(downloads).toBe(0);
  await page.locator('#a-red').check();
  await page.locator('#a-tlp').selectOption('TLP:GREEN');
  await page.locator('#a-tlp').selectOption('TLP:RED');
  await expect(page.locator('#a-red')).not.toBeChecked();
  await page.locator('#a-red').check();
  const download = page.waitForEvent('download');
  await page.locator('#a-save').click();
  await download;
});

test('the example and the clear button ask before replacing what was typed', async ({ page }) => {
  await page.goto('/reportar');
  await page.locator('#a-example').click();
  await expect(page.locator('#a-institution')).toHaveValue('Instituição Fictícia');
  await expect(text(page)).toContainText('*EXERCÍCIO*');
  await page.locator('#a-institution').fill('Minha');
  await page.locator('#a-example').click();
  await expect(page.locator('#a-no')).toBeFocused();
  await page.locator('#a-no').click();
  await expect(page.locator('#a-institution')).toHaveValue('Minha');
  await page.locator('#a-clear').click();
  await page.locator('#a-yes').click();
  await expect(page.locator('#a-institution')).toHaveValue('');
  await expect(page.locator('#a-iocs')).toHaveValue('');
  await expect(text(page)).not.toContainText('Minha');
  await expect(page.locator('#a-drill')).not.toBeChecked();
});

test('REP-4 the WhatsApp button never carries text', async ({ page }) => {
  await page.goto('/reportar');
  await fill(page);
  const links = page.locator('#partilhar a');
  expect(await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(['whatsapp://send', 'https://web.whatsapp.com/']);
  await expect(links.filter({ visible: true })).toHaveCount(1);
});

test('REP-4 a phone without a share menu, or a menu that fails, still has a way out', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
    Object.defineProperty(navigator, 'share', { value: () => Promise.reject(new DOMException('no', 'NotAllowedError')), configurable: true });
  });
  await page.goto('/reportar');
  await fill(page);
  await page.locator('#a-share').click();
  await expect(message(page)).toContainText('O menu de partilha não abriu');
  await expect(page.locator('#a-save')).toBeVisible();
});

test('DES-5 the form can be completed by keyboard', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to buttons when the user turns that setting on');
  await page.goto('/reportar');
  await page.locator('#a-clear').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('input[name=severity][value="1"]')).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('#a-drill')).toBeChecked();
  await page.keyboard.press('Tab');
  await page.keyboard.type('Teclado');
  await expect(text(page)).toContainText('Teclado');
});
