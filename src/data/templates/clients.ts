import { approvals, messageFields, sayThis, situations } from '../client-messages.ts';
import { t, type Text } from '../types.ts';
import { checks, h, list, numbered, p, sub, type Template, type TextBlock } from './types.ts';

const same = (x: Text): TextBlock => ({ kind: 'text', text: x });

/** All the client messages in one file, with the approval list first (CC-6, CC-7, CC-10). */
export const clientMessages: Template = {
  title: t('Clientes: mensagens para cinco situações', 'Clients: messages for five situations'),
  file: t('mensagens-para-clientes.docx', 'client-messages.docx'),
  use: t('Aprove os textos antes de um incidente. No dia, só se preenchem os campos.', 'Approve the texts before an incident. On the day, only the fields are filled in.'),
  prepares: t('Comunicação', 'Communications'), approves: t('Jurídico e Conformidade', 'Legal and compliance'),
  sharing: t('Interno até ser aprovado. Depois, público', 'Internal until approved. Public afterwards'), deadlines: ['instant-outage'],
  blocks: [
    h('Aprovação', 'Approval'),
    ...approvals.flatMap((a): TextBlock[] => [{ kind: 'subheading', text: a.who }, checks(...a.checks)]),
    p('Aprovado por [NOME E FUNÇÃO], em [DATA E HORA].', 'Approved by [NAME AND ROLE], on [DATE AND TIME].'),
    h('Campos a preencher', 'Fields to fill in'),
    { kind: 'fields', rows: Object.values(messageFields).map((f): [Text, Text] => [f.name, t(
      `Exemplo: ${f.example.pt}.${f.max === null ? '' : ` No SMS, até ${f.max} caracteres.`}`,
      `Example: ${f.example.en}.${f.max === null ? '' : ` In an SMS, up to ${f.max} characters.`}`,
    )]) },
    h('Diga isto, não aquilo', 'Say this, not that'),
    { kind: 'fields', rows: sayThis.map((s): [Text, Text] => [t(`Diga: ${s.say.pt}`, `Say: ${s.say.en}`), t(`Não diga: ${s.not.pt}\nPorquê: ${s.why.pt}`, `Do not say: ${s.not.en}\nWhy: ${s.why.en}`)]) },
    ...situations.flatMap((s): TextBlock[] => [
      { kind: 'heading', text: s.title }, same(s.use),
      sub('SMS', 'SMS'), same(s.sms),
      sub('Correio electrónico', 'Email'), same(t(`Assunto: ${s.email.subject.pt}`, `Subject: ${s.email.subject.en}`)), ...s.email.body.map(same),
      sub('Aviso na aplicação ou no sítio', 'App or website notice'), same(s.notice.title), same(s.notice.text),
      sub('Redes sociais', 'Social media'), same(s.social),
      sub('Guião para o centro de contacto e os balcões', 'Script for the contact centre and branches'), numbered(...s.script),
      sub('Perguntas difíceis', 'Difficult questions'), list(...s.questions.map((q) => t(`${q.question.pt} ${q.answer.pt}`, `${q.question.en} ${q.answer.en}`))),
    ]),
  ],
};
