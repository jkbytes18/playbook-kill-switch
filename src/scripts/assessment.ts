// Adds up the self-assessment (PB-8). Works only on this page: nothing is sent, stored or placed in the address.
const box = document.querySelector<HTMLElement>('#assessment-result');
const inputs = [...document.querySelectorAll<HTMLInputElement>('#assessment input')];
const total = document.querySelectorAll('[data-question]').length;
const results = [...document.querySelectorAll<HTMLElement>('[data-from]')];

function update(): void {
  const chosen = inputs.filter((i) => i.checked);
  const points = chosen.reduce((sum, i) => sum + Number(i.value), 0);
  const count = document.querySelector('#q-count');
  const sum = document.querySelector('#q-points');
  if (count) count.textContent = String(chosen.length);
  if (sum) sum.textContent = String(points);
  // A result only makes sense once every question has an answer.
  const result = chosen.length === total ? results.findLast((r) => points >= Number(r.dataset['from'])) : undefined;
  for (const r of results) r.hidden = r !== result;
}
function clear(): void {
  for (const i of inputs) i.checked = false;
  update();
}
if (box) {
  box.hidden = false;
  for (const i of inputs) i.addEventListener('change', update);
  document.querySelector('#q-clear')?.addEventListener('click', () => {
    clear();
    inputs[0]?.focus();
  });
  // Browsers may put old answers back when the reader returns to the page.
  addEventListener('pageshow', clear);
}
export {};
