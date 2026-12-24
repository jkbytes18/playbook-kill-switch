import { t, type Text } from './types.ts';

/** Where the lines on the interface map can be cut (DES-6). The numbers are the ones in the drawing. */
export const cutPoints: { name: Text; what: Text; sequence: string; cards: string[] }[] = [
  { name: t('Entrada pela Internet', 'Internet entry'), what: t('Portais, aplicações, APIs, correio e acesso remoto', 'Portals, apps, APIs, email and remote access'), sequence: 'S2', cards: ['websites', 'internet-banking', 'mobile-apis', 'public-apis', 'email', 'remote-access'] },
  { name: t('Canais de clientes', 'Client channels'), what: t('USSD, ATM, POS e centro de contacto', 'USSD, ATM, POS and contact centre'), sequence: 'S2', cards: ['mobile-money', 'atm', 'cards', 'contact-centre', 'ai-assistants'] },
  { name: t('Parceiros e pagamentos', 'Partners and payments'), what: t('Interrupção coordenada com o operador da ligação', 'Interruption coordinated with the operator of the connection'), sequence: 'S4', cards: ['interbank', 'swift', 'telecoms', 'group-links'] },
  { name: t('Camada de integração', 'Integration layer'), what: t('Separa todos os canais dos sistemas centrais. Exige duas pessoas', 'Separates every channel from the core systems. Needs two people'), sequence: 'S5', cards: ['integration'] },
  { name: t('Identidades', 'Identities'), what: t('Retira ao atacante as contas que usa para avançar', 'Takes away the accounts the attacker uses to spread'), sequence: 'S1', cards: ['identity'] },
  { name: t('Postos e balcões', 'Workstations and branches'), what: t('Contém a propagação dentro da rede', 'Contains the spread inside the network'), sequence: 'S3', cards: ['workstations', 'branches', 'servers'] },
];
