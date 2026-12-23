// Copies a text that is already on the page. Nothing is sent or kept. Without this script the text can still be selected.
for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-copy]')) {
  const source = document.getElementById(button.dataset['copy'] ?? '');
  const state = button.parentElement?.querySelector('.copy-state');
  if (!source || !state) continue;
  button.hidden = false;
  button.addEventListener('click', () => {
    state.textContent = '';
    navigator.clipboard.writeText(source.textContent).then(
      () => { state.textContent = button.dataset['done'] ?? ''; },
      () => {
        const details = source.closest('details');
        if (details) details.open = true;
        getSelection()?.selectAllChildren(source);
        state.textContent = button.dataset['failed'] ?? '';
      },
    );
  });
}
