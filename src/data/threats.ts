import { t, type Threat } from './types.ts';

/** Attack types (RES-1) and the sequence matrix (SEQ-4). The matrix is our recommendation, not taken from a source. */
export const threats: Record<string, Threat> = {
  'vulnerability-exploitation': {
    name: t('Exploração automática de vulnerabilidades', 'Automated vulnerability exploitation'),
    what: t('Agentes de IA analisam correcções publicadas, descobrem a falha e exploram servidores expostos sem intervenção humana.', 'AI agents analyse published fixes, work out the flaw and exploit exposed servers with no human intervention.'),
    signs: [t('Exploração de uma falha poucas horas depois de publicada a correcção', 'Exploitation of a flaw within hours of the fix being published'), t('Muitos pedidos parecidos, com pequenas variações e sem pausas', 'Many similar requests, with small variations and no pauses'), t('Processos novos num servidor exposto à Internet', 'New processes on a server exposed to the Internet')],
    cards: ['websites', 'public-apis', 'servers'],
    sources: ['T-01'], first: ['S0', 'S2'], ifSpreading: ['S3', 'S4', 'S5', 'S6'],
  },
  'autonomous-agents': {
    name: t('Agentes de intrusão autónomos', 'Autonomous intrusion agents'),
    what: t('A IA executa grande parte da intrusão: procura, entra, experimenta e adapta-se. As pessoas escolhem os alvos.', 'AI carries out much of the intrusion: it searches, gets in, tries and adapts. People choose the targets.'),
    signs: [t('Várias frentes ao mesmo tempo, a um ritmo impossível para uma pessoa', 'Several fronts at once, at a pace no person can match'), t('O ataque muda de caminho segundos depois de um bloqueio', 'The attack changes route seconds after a block'), t('Uma conta a consultar muitos sistemas por ordem', 'One account querying many systems in order')],
    cards: ['public-apis', 'identity', 'remote-access'],
    sources: ['T-01', 'T-03'], first: ['S0', 'S1', 'S2', 'S3'], ifSpreading: ['S4', 'S5', 'S6'],
  },
  'adaptive-malware': {
    name: t('Malware adaptativo', 'Adaptive malware'),
    what: t('O programa malicioso é refeito com IA até os produtos de segurança deixarem de o reconhecer.', 'The malicious program is rebuilt with AI until security products no longer recognise it.'),
    signs: [t('Comportamento suspeito sem que o antivírus identifique nada', 'Suspicious behaviour with nothing identified by the antivirus'), t('O mesmo efeito em vários postos, com ficheiros diferentes', 'The same effect on several workstations, with different files'), t('Protecção desligada ou cópias de segurança apagadas', 'Protection switched off or backups deleted')],
    cards: ['workstations', 'servers', 'backups'],
    sources: ['T-03'], first: ['S0', 'S1', 'S3'], ifSpreading: ['S2', 'S4', 'S5', 'S6'],
  },
  'deepfake-fraud': {
    name: t('Fraude com voz ou vídeo falsos (deepfake)', 'Deepfake voice and video fraud'),
    what: t('Voz ou vídeo falsos imitam um administrador, um cliente ou um fornecedor para autorizar pagamentos ou passar verificações de identidade.', 'Fake voice or video imitates an executive, a client or a vendor to authorise payments or pass identity checks.'),
    signs: [t('Pedido urgente e secreto, por um canal fora do habitual', 'Urgent and secret request, over an unusual channel'), t('Recusa em ser contactado de volta', 'Refusal to be called back'), t('Mudança de conta de destino pouco antes de um pagamento', 'Change of destination account shortly before a payment')],
    cards: ['contact-centre', 'interbank', 'identity'],
    sources: ['T-06'], first: ['S0', 'S1'], ifSpreading: ['S2', 'S4'],
  },
  'ai-phishing': {
    name: t('Phishing escrito por IA', 'AI-written phishing'),
    what: t('Mensagens sem erros, adaptadas a cada pessoa, e conversas que se ajustam às respostas.', 'Messages with no mistakes, adapted to each person, and conversations that adjust to the answers.'),
    signs: [t('Mensagem correcta e pessoal, mas com um pedido invulgar', 'Correct and personal message, but with an unusual request'), t('Vários colaboradores com mensagens diferentes que levam ao mesmo sítio', 'Several staff members with different messages that lead to the same website'), t('Início de sessão estranho imediatamente depois de abrir um link', 'Unusual login right after opening a link')],
    cards: ['email', 'workstations', 'identity'],
    sources: ['T-06'], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3'],
  },
  'credential-attacks': {
    name: t('Ataques a credenciais em grande escala', 'Credential attacks at scale'),
    what: t('Palavras-passe testadas em muitas contas e sessões roubadas usadas de novo, em grande escala.', 'Passwords tried on many accounts and stolen sessions reused, on a large scale.'),
    signs: [t('Muitas falhas de início de sessão, espalhadas por muitas contas', 'Many failed logins, spread over many accounts'), t('A mesma sessão em dois países', 'The same session in two countries'), t('Pedidos de MFA que o utilizador não fez', 'MFA requests the user did not make')],
    cards: ['internet-banking', 'mobile-apis', 'identity'],
    // The only source found was second-hand, so none is cited.
    sources: [], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3', 'S4'],
  },
  'ai-system-attacks': {
    name: t('Ataques aos sistemas de IA da Instituição', "Attacks on the Institution's own AI systems"),
    what: t('Instruções escondidas ou permissões excessivas levam o assistente ou o agente da Instituição a revelar dados ou a agir contra ela.', "Hidden instructions or excessive permissions lead the Institution's assistant or agent to reveal data or act against it."),
    signs: [t('Respostas com dados que o utilizador não devia ver', 'Answers with data the user should not see'), t('O agente chama ferramentas ou sistemas fora da sua função', 'The agent calls tools or systems outside its function'), t('Aumento súbito de custos ou de pedidos do sistema de IA', 'Sudden rise in the cost or requests of the AI system')],
    cards: ['ai-assistants', 'ai-agents', 'build-pipeline'],
    sources: ['T-09'], first: ['S0', 'S1', 'S2'], ifSpreading: ['S3', 'S5'],
  },
};
