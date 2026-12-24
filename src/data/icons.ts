/** One icon for each concept, across the whole site (REDESIGN_PROMPT.md section 6). Values are Phosphor names. */
export const icons = {
  protection: 'shield-check', alert: 'warning', killSwitch: 'power', detection: 'binoculars', team: 'users-three', malware: 'bug', network: 'network', cloud: 'cloud',
  recovery: 'arrow-counter-clockwise', check: 'check-square', map: 'tree-structure', bank: 'bank', insurance: 'umbrella', mobile: 'device-mobile', telecoms: 'cell-tower',
  law: 'scales', phishing: 'envelope-simple', identity: 'fingerprint', data: 'database', playbook: 'book-open', share: 'share-network', contact: 'phone',
  search: 'magnifying-glass', menu: 'list', close: 'x', arrow: 'arrow-right', copy: 'copy', print: 'printer', whatsapp: 'whatsapp-logo', template: 'file-text', partners: 'handshake',
} as const;
export type IconName = keyof typeof icons;
