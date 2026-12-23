// Says on the alert tool that the page is a kept copy (NAV-6). It asks the browser only and makes no request (REP-7).
const note = document.querySelector<HTMLElement>('#offline-alert');
const update = (): void => { if (note) note.hidden = navigator.onLine; };
addEventListener('online', update);
addEventListener('offline', update);
update();
export {};
