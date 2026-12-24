import type { IconName } from './icons.ts';
import type { PageId } from './routes.ts';
import { t, type Text } from './types.ts';

/** The words of the home page, in the order they appear. The heading and introduction are in home.mdx. */
export const home = {
  services: {
    title: t('Por onde começar', 'Where to start'),
    items: [
      { page: 'killSwitch', icon: 'killSwitch', text: t('Isolar com rapidez, no menor âmbito possível e de forma reversível.', 'Isolate quickly, as narrowly as possible, and reversibly.'), action: t('Ver como funciona', 'See how it works') },
      { page: 'response', icon: 'protection', text: t('Quatro fases, do trabalho antes do ataque às lições depois dele.', 'Four phases, from the work before the attack to the lessons after it.'), action: t('Ver as fases', 'See the phases') },
      { page: 'notifications', icon: 'law', text: t('Quem notificar, quando e como. Um isolamento pode dar início a um prazo de minutos.', 'Who to notify, when and how. An isolation can start a deadline measured in minutes.'), action: t('Ver os prazos', 'See the deadlines') },
      { page: 'templates', icon: 'template', text: t('Relatórios e mensagens prontos a preencher.', 'Reports and messages ready to fill in.'), action: t('Abrir os modelos', 'Open the templates') },
    ] satisfies { page: PageId; icon: IconName; text: Text; action: Text }[],
  },
  frameworks: {
    title: t('Em que se baseia', 'What it is based on'),
    sources: t('Ver as fontes e os textos oficiais', 'See the sources and official texts'),
    /** Sources: L-01 and L-02; F-01, table 1; F-08. */
    items: [
      { icon: 'law', title: t('Banco de Moçambique', 'Banco de Moçambique'), text: t('Directrizes de resiliência cibernética e de reporte de incidentes. Os deveres legais estão marcados como tal.', 'Guidelines on cyber resilience and incident reporting. Legal duties are marked as such.') },
      { icon: 'protection', title: t('NIST CSF 2.0', 'NIST CSF 2.0'), text: t('Seis funções: governar, identificar, proteger, detectar, responder e recuperar.', 'Six Functions: govern, identify, protect, detect, respond and recover.') },
      { icon: 'share', title: t('TLP 2.0', 'TLP 2.0'), text: t('Etiquetas que indicam com quem se pode partilhar cada informação.', 'Labels that show who each piece of information may be shared with.') },
    ] satisfies { icon: IconName; title: Text; text: Text }[],
  },
  before: {
    title: t('Antes de usar', 'Before you use it'),
    text: t('Este é um playbook de referência. Assenta num modelo de governação corporativa com um quadro de gestão do risco empresarial (ERMF). Cada instituição tem de o adaptar à sua estrutura e aos seus sistemas, e testar os isolamentos antes de precisar deles.', 'This is a reference playbook. It is based on a corporate governance model with an enterprise risk management framework (ERMF). Each Institution must adapt it to its own structure and systems, and test the isolations before it needs them.'),
    checks: {
      pt: [
        'As equipas jurídica e de conformidade de cada instituição devem validar o conteúdo antes de o adoptar.',
        'Mantenha internas as versões preenchidas, com contactos, sistemas, registos e limiares. Não as publique.',
      ],
      en: [
        'Each Institution\'s legal and compliance teams must validate the content before adopting it.',
        'Keep completed versions internal, with their contacts, systems, registers and thresholds. Do not publish them.',
        'If the two languages differ, the Portuguese version prevails.',
      ],
    },
    image: t('Cadeado de metal escuro sobre uma placa de circuitos', 'Dark metal padlock on a circuit board'),
  },
  prepare: {
    text: t('Num ataque rápido, só funciona o que já estava pronto: os registos preenchidos, quem pode decidir, os isolamentos testados e um canal alternativo.', 'In a fast attack, only what was already prepared works: completed registers, people who can decide, tested isolations and an alternative channel.'),
    action: t('Ver a preparação', 'See how to prepare'),
    image: t('Um interruptor num escudo, ligado a bancos, servidores e um telemóvel', 'A power switch on a shield, connected to banks, servers and a phone'),
  },
  closing: {
    title: t('Comece com um registo, um isolamento e um teste', 'Start with one register, one isolation and one test'),
    text: t('Um plano em três etapas, uma versão mínima e um teste rápido para saber em que ponto está.', 'A plan in three stages, a minimum version and a quick test to see where you stand.'),
  },
};
