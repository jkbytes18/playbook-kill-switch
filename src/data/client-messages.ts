import type { Lang } from '../i18n/index.ts';
import { t, type Text } from './types.ts';

/**
 * Messages for clients (SPEC section 9). {name} stands for a field to fill in.
 * scripts/lib/messages.ts stops the build if a text breaks CC-3, CC-4, CC-5, CC-8 or CC-9.
 */
export interface Field {
  name: Text;
  example: Text;
  /** Longest text that still fits in one SMS. Null if the field is not used in SMS. */
  max: number | null;
}
export const messageFields = {
  institution: { name: t('INSTITUIÇÃO', 'INSTITUTION'), example: t('Instituição X', 'Institution X'), max: 14 },
  service: { name: t('SERVIÇO', 'SERVICE'), example: t('a aplicação móvel', 'the mobile app'), max: 24 },
  channels: { name: t('CANAIS DISPONÍVEIS', 'AVAILABLE CHANNELS'), example: t('ATM, POS e balcões', 'ATMs, POS and branches'), max: 24 },
  time: { name: t('HORA', 'TIME'), example: t('18h30', '18:30'), max: 5 },
  phone: { name: t('LINHA DE APOIO', 'SUPPORT LINE'), example: t('800 XXX XXX', '800 XXX XXX'), max: 15 },
  working: { name: t('O QUE JÁ FUNCIONA', 'WHAT WORKS'), example: t('consultar saldos', 'check balances'), max: 24 },
  limited: { name: t('O QUE AINDA NÃO FUNCIONA', 'WHAT DOES NOT WORK YET'), example: t('transferências', 'transfers'), max: 24 },
  affected: { name: t('O QUE FOI AFECTADO', 'WHAT WAS AFFECTED'), example: t('o seu nome e contacto', 'your name and contact'), max: 28 },
  action: { name: t('O QUE O CLIENTE DEVE FAZER', 'WHAT THE CLIENT MUST DO'), example: t('Mude a palavra-passe', 'Change your password'), max: 30 },
  remedy: { name: t('O QUE A INSTITUIÇÃO VAI FAZER E ATÉ QUANDO', 'WHAT THE INSTITUTION WILL DO AND BY WHEN'), example: t('Vamos analisar o seu caso até sexta-feira', 'We will review your case by Friday'), max: null },
  date: { name: t('DATA E HORA', 'DATE AND TIME'), example: t('24 de Dezembro, às 18h30', '24 December at 18:30'), max: null },
  signature: { name: t('NOME E FUNÇÃO', 'NAME AND ROLE'), example: t('Direcção de Clientes', 'Client services'), max: null },
} as const satisfies Record<string, Field>;
export type FieldId = keyof typeof messageFields;

export interface Situation {
  id: string;
  title: Text;
  /** When to use it, and what must be true first. */
  use: Text;
  sms: Text;
  email: { subject: Text; body: Text[] };
  notice: { title: Text; text: Text };
  social: Text;
  script: Text[];
  /** The question is in the client's words, so the rules on wording apply only to the answer. */
  questions: { question: Text; answer: Text }[];
}

const pin = t('Nunca lhe pedimos PIN, palavras-passe ou códigos, por nenhum canal.', 'We never ask for your PIN, passwords or codes, through any channel.');
const dear = t('Estimado cliente,', 'Dear client,');
const signed = t('{signature}\n{institution}', '{signature}\n{institution}');
const help = t('Precisa de ajuda? Ligue para {phone} ou visite um balcão.', 'Need help? Call {phone} or visit a branch.');
const greeting = t('Bom dia, obrigado por nos contactar. Como posso ajudar?', 'Good morning, thank you for contacting us. How can I help?');
const never = t('Não peça PIN, palavras-passe nem códigos. Diga ao cliente: "Nunca lhe pedimos PIN, palavras-passe ou códigos."', 'Do not ask for a PIN, passwords or codes. Tell the client: "We never ask for your PIN, passwords or codes."');
const unknown = t('Se não souber responder: "Não tenho essa informação. Vou registar a sua pergunta e damos-lhe uma resposta."', 'If you do not know the answer: "I do not have that information. I will record your question and we will get back to you."');

export const situations: Situation[] = [
  {
    id: 'suspensao',
    title: t('Suspensão por precaução', 'Precautionary suspension'),
    use: t('Primeira mensagem, logo que a suspensão esteja confirmada. Use "por precaução" só se for verdade.', 'First message, as soon as the suspension is confirmed. Say "as a precaution" only if it is true.'),
    sms: t('{institution}: suspendemos temporariamente {service} por precaução. Use {channels}. Nova informação até às {time}.', '{institution}: we have temporarily suspended {service} as a precaution. Please use {channels}. Next update by {time}.'),
    email: {
      subject: t('Suspendemos temporariamente {service}', 'We have temporarily suspended {service}'),
      body: [
        dear,
        t('Suspendemos temporariamente {service} como medida de precaução.', 'We have temporarily suspended {service} as a precautionary measure.'),
        t('Pode continuar a utilizar {channels}.', 'You can continue to use {channels}.'),
        t('Se fez uma operação há pouco tempo, confirme o resultado num desses canais antes de a repetir.', 'If you made a transaction recently, check the result on one of those channels before repeating it.'),
        t('Voltaremos a informar até às {time}.', 'We will give you another update by {time}.'),
        pin, help, signed,
      ],
    },
    notice: {
      title: t('Serviço temporariamente suspenso', 'Service temporarily suspended'),
      text: t(`Suspendemos temporariamente {service} como medida de precaução. Pode continuar a utilizar {channels}. Voltaremos a informar até às {time}. ${pin.pt}`, `We have temporarily suspended {service} as a precautionary measure. You can continue to use {channels}. We will give you another update by {time}. ${pin.en}`),
    },
    social: t(`Suspendemos temporariamente {service} como medida de precaução. Pode continuar a utilizar {channels}. Voltaremos a informar aqui até às {time}. ${pin.pt} Não partilhe dados da sua conta nos comentários.`, `We have temporarily suspended {service} as a precautionary measure. You can continue to use {channels}. We will post another update here by {time}. ${pin.en} Please do not share account details in the comments.`),
    script: [
      greeting,
      t('"Suspendemos temporariamente {service} como medida de precaução. Pode continuar a utilizar {channels}."', '"We have temporarily suspended {service} as a precautionary measure. You can continue to use {channels}."'),
      t('"Voltamos a informar até às {time}. Posso ajudá-lo a fazer agora o que precisa por outro canal?"', '"We will give another update by {time}. Can I help you do what you need through another channel now?"'),
      never, unknown,
    ],
    questions: [
      { question: t('Foi um ataque?', 'Was it an attack?'), answer: t('Suspendemos o serviço por precaução e estamos a verificar. Só damos informação confirmada. Voltamos a informar até às {time}.', 'We suspended the service as a precaution and we are checking. We only give confirmed information. We will give another update by {time}.') },
      { question: t('O meu dinheiro está seguro?', 'Is my money safe?'), answer: t('Compreendo a sua preocupação. A verificação ainda decorre. Se algo afectar a sua conta, contactamo-lo directamente. Pode ver o seu saldo em {channels}.', 'I understand your concern. The check is still under way. If anything affects your account, we will contact you directly. You can see your balance through {channels}.') },
      { question: t('Quando volta?', 'When will it be back?'), answer: t('Ainda não temos uma hora certa e prefiro não avançar uma previsão. Damos nova informação até às {time}.', 'We do not have a definite time yet and I would rather not guess. We will give another update by {time}.') },
    ],
  },
  {
    id: 'parcial',
    title: t('Disponibilidade parcial', 'Partial availability'),
    use: t('Parte do serviço voltou, ou só parte foi suspensa.', 'Part of the service is back, or only part was suspended.'),
    sms: t('{institution}: já pode {working}. Ainda sem {limited}. Use {channels}. Nova informação até às {time}.', '{institution}: you can now {working}. Not yet available: {limited}. Please use {channels}. Next update by {time}.'),
    email: {
      subject: t('Parte do serviço está disponível', 'Part of the service is available'),
      body: [
        dear,
        t('Já pode {working} com {service}.', 'You can now {working} with {service}.'),
        t('Ainda não está disponível: {limited}. Para isso, utilize {channels}.', 'Not yet available: {limited}. For that, please use {channels}.'),
        t('Voltaremos a informar até às {time}.', 'We will give you another update by {time}.'),
        pin, help, signed,
      ],
    },
    notice: {
      title: t('Serviço disponível em parte', 'Service partly available'),
      text: t(`Já pode {working}. Ainda não está disponível: {limited}. Para isso, utilize {channels}. Voltaremos a informar até às {time}. ${pin.pt}`, `You can now {working}. Not yet available: {limited}. For that, please use {channels}. We will give you another update by {time}. ${pin.en}`),
    },
    social: t(`Já pode {working} com {service}. Ainda não está disponível: {limited}. Para isso, utilize {channels}. Voltaremos a informar aqui até às {time}. ${pin.pt}`, `You can now {working} with {service}. Not yet available: {limited}. For that, please use {channels}. We will post another update here by {time}. ${pin.en}`),
    script: [
      greeting,
      t('"Já pode {working}. Ainda não está disponível: {limited}."', '"You can now {working}. Not yet available: {limited}."'),
      t('"Para isso, pode utilizar {channels}. Voltamos a informar até às {time}."', '"For that, you can use {channels}. We will give another update by {time}."'),
      never, unknown,
    ],
    questions: [
      { question: t('Porque é que só uma parte funciona?', 'Why does only part of it work?'), answer: t('Estamos a repor o serviço por partes e a verificar cada uma antes de a abrir.', 'We are restoring the service in parts and checking each one before opening it.') },
      { question: t('A minha transferência desapareceu?', 'Has my transfer disappeared?'), answer: t('Vamos verificar em conjunto. Diga-me o dia e a hora aproximada. Peço que não a repita antes de confirmarmos.', 'Let us check together. Please tell me the day and approximate time. Please do not repeat it before we confirm.') },
      { question: t('Quando fica tudo normal?', 'When will everything be back to normal?'), answer: t('Ainda não temos uma hora certa. Damos nova informação até às {time}.', 'We do not have a definite time yet. We will give another update by {time}.') },
    ],
  },
  {
    id: 'sem-novidades',
    title: t('Actualização sem novidades', 'Update with no new information'),
    use: t('Chegou a hora prometida e ainda não há novidades. Envie a mensagem mesmo assim: o silêncio preocupa mais.', 'The promised time has come and there is no news. Send it anyway: silence worries people more.'),
    sms: t('{institution}: ainda suspenso: {service}. Continuamos a trabalhar. Use {channels}. Nova informação até às {time}.', '{institution}: still suspended: {service}. We are still working on it. Please use {channels}. Next update by {time}.'),
    email: {
      subject: t('Ponto de situação: {service}', 'Update: {service}'),
      body: [
        dear,
        t('Prometemos informar a esta hora. O serviço continua suspenso: {service}.', 'We promised an update at this time. The service is still suspended: {service}.'),
        t('Ainda não temos uma hora prevista para a reposição. Informamos assim que estiver confirmada.', 'We do not have a return time yet. We will tell you once it is confirmed.'),
        t('Pode continuar a utilizar {channels}.', 'You can continue to use {channels}.'),
        t('Voltaremos a informar até às {time}.', 'We will give you another update by {time}.'),
        pin, help, signed,
      ],
    },
    notice: {
      title: t('O serviço continua suspenso', 'The service is still suspended'),
      text: t(`Continuamos a trabalhar para repor {service}. Pode continuar a utilizar {channels}. Voltaremos a informar até às {time}. ${pin.pt}`, `We are still working to restore {service}. You can continue to use {channels}. We will give you another update by {time}. ${pin.en}`),
    },
    social: t(`Continuamos a trabalhar para repor {service}. Ainda não temos uma hora prevista para a reposição. Pode continuar a utilizar {channels}. Voltaremos a informar aqui até às {time}. ${pin.pt}`, `We are still working to restore {service}. We do not have a return time yet. You can continue to use {channels}. We will post another update here by {time}. ${pin.en}`),
    script: [
      greeting,
      t('"O serviço continua suspenso e ainda não temos uma hora prevista para a reposição. Lamento o incómodo."', '"The service is still suspended and we do not have a return time yet. I am sorry for the inconvenience."'),
      t('"Pode utilizar {channels}. Voltamos a informar até às {time}."', '"You can use {channels}. We will give another update by {time}."'),
      never, unknown,
    ],
    questions: [
      { question: t('Porque demora tanto?', 'Why is it taking so long?'), answer: t('Só repomos o serviço depois de o verificar. Lamento o incómodo.', 'We only restore the service after checking it. I am sorry for the inconvenience.') },
      { question: t('Estão a esconder alguma coisa?', 'Are you hiding something?'), answer: t('Dizemos o que está confirmado e, quando não sabemos, também o dizemos. Damos nova informação até às {time}.', 'We say what is confirmed and, when we do not know, we say that too. We will give another update by {time}.') },
      { question: t('Tive prejuízo. Quem paga?', 'I lost money because of this. Who pays?'), answer: t('Lamento. Vou registar a sua reclamação agora e dou-lhe o número. A Instituição analisa e responde-lhe.', 'I am sorry. I will record your complaint now and give you its number. The Institution will review it and reply to you.') },
    ],
  },
  {
    id: 'reposto',
    title: t('Serviço reposto', 'Service restored'),
    use: t('Só depois de a reposição estar confirmada. Não diga que está "tudo resolvido" se a verificação continuar.', 'Only after the restoration is confirmed. Do not say that "everything is solved" if checks continue.'),
    sms: t('{institution}: já pode voltar a usar {service}. Confirme as últimas operações antes de repetir. Ajuda: {phone}. Obrigado.', '{institution}: you can use {service} again. Please check your latest transactions before repeating any. Help: {phone}. Thank you.'),
    email: {
      subject: t('Já pode voltar a usar {service}', 'You can use {service} again'),
      body: [
        dear,
        t('Já pode voltar a usar {service}, desde {date}.', 'You can use {service} again, since {date}.'),
        t('Confirme as suas últimas operações antes de repetir alguma. Se vir algo que não reconhece, ligue de imediato para {phone}.', 'Please check your latest transactions before repeating any. If you see something you do not recognise, call {phone} right away.'),
        t('Podem surgir mensagens falsas sobre esta suspensão. Não abra links nem forneça dados.', 'There may be fake messages about this suspension. Do not open links or give out any details.'),
        pin,
        t('Lamentamos o incómodo e agradecemos a sua paciência.', 'We are sorry for the inconvenience and thank you for your patience.'),
        signed,
      ],
    },
    notice: {
      title: t('O serviço está novamente disponível', 'The service is back'),
      text: t(`Já pode voltar a usar {service}. Confirme as suas últimas operações antes de repetir alguma. Se vir algo que não reconhece, ligue para {phone}. ${pin.pt}`, `You can use {service} again. Please check your latest transactions before repeating any. If you see something you do not recognise, call {phone}. ${pin.en}`),
    },
    social: t(`Já pode voltar a usar {service}. Lamentamos o incómodo e agradecemos a sua paciência. Confirme as suas últimas operações. Dúvidas: {phone}. ${pin.pt}`, `You can use {service} again. We are sorry for the inconvenience and thank you for your patience. Please check your latest transactions. Questions: {phone}. ${pin.en}`),
    script: [
      greeting,
      t('"Já pode voltar a usar {service}. Lamentamos o incómodo."', '"You can use {service} again. We are sorry for the inconvenience."'),
      t('"Confirme as suas últimas operações. Há alguma que não reconheça?" Se houver, transfira de imediato a chamada para a equipa de fraude.', '"Please check your latest transactions. Is there any you do not recognise?" If there is, transfer the call to the fraud team at once.'),
      never, unknown,
    ],
    questions: [
      { question: t('O que aconteceu afinal?', 'So what happened?'), answer: t('Suspendemos o serviço para o verificar e já o repusemos. Se houver mais informação confirmada que lhe interesse, informamos.', 'We suspended the service to check it and have now restored it. If there is more confirmed information that matters to you, we will tell you.') },
      { question: t('Os meus dados foram roubados?', 'Was my data stolen?'), answer: t('Se confirmarmos que os seus dados foram afectados, contactamo-lo directamente e dizemos o que fazer.', 'If we confirm that your data was affected, we will contact you directly and tell you what to do.') },
      { question: t('Vai voltar a acontecer?', 'Will it happen again?'), answer: t('Não lhe posso prometer que não. Se for preciso, voltamos a suspender um serviço para proteger os clientes.', 'I cannot promise that it will not. If needed, we will suspend a service again to protect clients.') },
    ],
  },
  {
    id: 'clientes-afectados',
    title: t('Dados ou dinheiro de clientes afectados', 'Client data or money affected'),
    use: t('Só para os clientes afectados, e logo que esteja confirmado. Comunique com clareza e sem demora. Valide previamente com o Jurídico e confirme que coincide com o que foi comunicado ao regulador.', 'Only for the clients affected, and as soon as it is confirmed. Communicate clearly and without delay. Validate it with legal first and check that it matches what the regulator has been told.'),
    sms: t('{institution}: um incidente afectou {affected}. {action}. Ligue {phone} ou vá a um balcão. Nunca pedimos PIN.', '{institution}: an incident affected {affected}. {action}. Call {phone} or visit us. We never ask for your PIN.'),
    email: {
      subject: t('Informação importante sobre a sua conta', 'Important information about your account'),
      body: [
        dear,
        t('Confirmámos que um incidente afectou {affected}. Lamentamos.', 'We have confirmed that an incident affected {affected}. We are sorry.'),
        t('O que deve fazer agora: {action}.', 'What you should do now: {action}.'),
        t('O que nós vamos fazer: {remedy}.', 'What we will do: {remedy}.'),
        t('Verifique os movimentos da sua conta. Se houver algum que não reconheça, ligue de imediato para {phone}.', 'Check the transactions on your account. If there is any you do not recognise, call {phone} right away.'),
        t('Desconfie de quem o contactar sobre este assunto. Se tiver dúvidas, desligue e ligue para {phone}.', 'Be wary of anyone who contacts you about this. If in doubt, hang up and call {phone}.'),
        pin,
        t('Voltamos a contactá-lo até {date}.', 'We will contact you again by {date}.'),
        signed,
      ],
    },
    notice: {
      title: t('Informação importante sobre a sua conta', 'Important information about your account'),
      text: t(`Um incidente afectou {affected}. {action}. Para ajuda, ligue para {phone} ou visite um balcão. ${pin.pt}`, `An incident affected {affected}. {action}. For help, call {phone} or visit a branch. ${pin.en}`),
    },
    social: t(`Confirmámos um incidente que afectou alguns clientes. Estamos a contactar cada um directamente. Se tiver dúvidas, ligue para {phone} ou visite um balcão. ${pin.pt} Não partilhe dados da sua conta nos comentários.`, `We have confirmed an incident that affected some clients. We are contacting each of them directly. If you have questions, call {phone} or visit a branch. ${pin.en} Please do not share account details in the comments.`),
    script: [
      greeting,
      t('Confirme a identidade do cliente pelo processo normal, antes de falar da conta.', "Confirm the client's identity through the normal process before discussing the account."),
      t('"Confirmámos que um incidente afectou {affected}. Lamentamos."', '"We have confirmed that an incident affected {affected}. We are sorry."'),
      t('"O que deve fazer agora: {action}. O que nós vamos fazer: {remedy}."', '"What you should do now: {action}. What we will do: {remedy}."'),
      t('Ajude o cliente a fazê-lo durante a chamada ou ao balcão. Registe a reclamação e dê-lhe o número.', 'Help the client do it during the call or at the branch. Record the complaint and give them its number.'),
      never, unknown,
    ],
    questions: [
      { question: t('Perdi dinheiro. Vão devolver?', 'I lost money. Will you give it back?'), answer: t('Lamento muito. Vou registar agora o seu caso. {remedy}.', 'I am very sorry. I will record your case now. {remedy}.') },
      { question: t('Quem tem os meus dados?', 'Who has my data?'), answer: t('Ainda não posso confirmar isso. O que sabemos é que afectou {affected}. O mais importante agora: {action}.', 'I cannot confirm that yet. What we know is that it affected {affected}. The most important thing now: {action}.') },
      { question: t('Porque não me avisaram antes?', 'Why did you not tell me sooner?'), answer: t('Contactámos os clientes logo que confirmámos quem foi afectado. Compreendo a sua insatisfação e posso registá-la.', 'We contacted clients as soon as we confirmed who was affected. I understand your frustration and I can record it.') },
    ],
  },
];

/** "Say this / not this" (CC-10). The right-hand side breaks the rules on purpose. */
export const sayThis: { say: Text; not: Text; why: Text }[] = [
  { say: t('Suspendemos temporariamente a aplicação como medida de precaução.', 'We have temporarily suspended the app as a precautionary measure.'), not: t('Fomos alvo de um ataque informático.', 'We were hit by a cyber attack.'), why: t('O cliente precisa de saber o que parou e o que fazer, não o método.', 'Clients need to know what stopped and what to do, not the method.') },
  { say: t('Estamos a verificar. Só damos informação confirmada.', 'We are checking. We only give confirmed information.'), not: t('É só uma falha técnica.', 'It is just a technical fault.'), why: t('Se não for verdade, destrói a confiança quando se souber.', 'If untrue, it destroys trust when the truth comes out.') },
  { say: t('Se algo afectar a sua conta, contactamo-lo directamente.', 'If anything affects your account, we will contact you directly.'), not: t('Os seus dados e o seu dinheiro estão seguros.', 'Your data and money are safe.'), why: t('Não prometa antes de estar confirmado.', 'Do not promise before it is confirmed.') },
  { say: t('Voltaremos a informar até às 18h30.', 'We will give you another update by 18:30.'), not: t('Voltamos em breve.', 'We will be back soon.'), why: t('Uma hora certa tranquiliza. E tem de ser cumprida.', 'A definite time reassures people. And it must be kept.') },
  { say: t('Pode continuar a utilizar ATM, POS e balcões.', 'You can continue to use ATMs, POS and branches.'), not: t('Todos os outros sistemas não foram comprometidos.', 'No other systems were compromised.'), why: t('Diga o que funciona, sem falar de sistemas.', 'Say what works, without mentioning systems.') },
  { say: t('Um incidente afectou o seu nome e contacto. Mude a palavra-passe.', 'An incident affected your name and contact. Change your password.'), not: t('Alguns utilizadores poderão ter sido impactados.', 'Some users may have been impacted.'), why: t('Se o cliente tem de agir, diga-o claramente.', 'If the client must act, say so clearly.') },
  { say: t('Lamentamos o incómodo.', 'We are sorry for the inconvenience.'), not: t('A culpa é do fornecedor.', 'It is the vendor\'s fault.'), why: t('Não aponte culpados. A investigação ainda decorre.', 'Do not blame anyone. The investigation is still under way.') },
];

export const approvals: { who: Text; checks: Text[] }[] = [
  { who: t('Jurídico', 'Legal'), checks: [
    t('Tudo o que está escrito é verdade agora', 'Everything written is true right now'),
    t('Não nega o incidente nem promete o que não está confirmado', 'It does not deny the incident or promise anything unconfirmed'),
    t('Se os clientes foram afectados, a mensagem indica-o com clareza', 'If clients were affected, the message says so clearly'),
  ] },
  { who: t('Conformidade', 'Compliance'), checks: [
    t('Coincide com o que foi comunicado ao Banco de Moçambique e aos CSIRTs', 'It matches what Banco de Moçambique and the CSIRTs were told'),
    t('Os avisos obrigatórios a clientes estão cumpridos', 'Mandatory notices to clients are fulfilled'),
  ] },
  { who: t('Comunicação', 'Communications'), checks: [
    t('Indica que serviço parou, o que funciona, o que fazer e quando há mais informação', 'It says which service stopped, what works, what to do and when there is more information'),
    t('Não tem palavras alarmantes, causas, sistemas, números nem culpados', 'It has no alarming words, causes, systems, numbers or blame'),
    t('Lembra que nunca pedimos PIN, palavras-passe ou códigos', 'It reminds clients that we never ask for PINs, passwords or codes'),
    t('O SMS não tem links e cabe em 160 caracteres', 'The SMS has no links and fits in 160 characters'),
    t('Balcões e centro de contacto receberam o guião antes dos clientes', 'Branches and the contact centre received the script before clients'),
  ] },
];

/** Replaces {name} with [NOME DO CAMPO], or with what `value` gives. */
export function fill(text: string, lang: Lang, value: (id: FieldId) => string = (id) => `[${messageFields[id].name[lang]}]`): string {
  return text.replace(/\{([a-z]+)\}/g, (_, id: string) => {
    if (!Object.hasOwn(messageFields, id)) throw new Error(`Unknown field in a client message: ${id}`);
    return value(id as FieldId);
  });
}

/** The version without accents (CC-8). */
export const withoutAccents = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '');

// The characters of the standard SMS alphabet that these messages may use.
const smsAlphabet = /^[A-Za-z0-9 \n@£$¥èéùìòÇØøÅåÆæßÉ!"#¤%&'()*+,\-./:;<=>?¡ÄÖÑÜ§¿äöñüà_]*$/;
/** How many SMS a text needs: 160 characters in the standard alphabet, 70 with any other letter, less when split. */
export function smsParts(text: string): number {
  const [one, several] = smsAlphabet.test(text) ? [160, 153] : [70, 67];
  return text.length <= one ? 1 : Math.ceil(text.length / several);
}
