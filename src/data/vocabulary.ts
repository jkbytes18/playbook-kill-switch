import { t } from './types.ts';

/** Wording shared by many fictional entries. Roles, never people. */
export const role = {
  csirtLead: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead'),
  soc: t('Analista de turno do SOC', 'SOC on-duty analyst'),
  leads: t('Dois responsáveis de turno: CSIRT e infra-estrutura', 'Two on-duty leads: CSIRT and infrastructure'),
  leadAndExecutive: t('Responsável de turno do CSIRT e administrador de turno', 'CSIRT on-duty lead and on-duty executive'),
  security: t('Responsável pela segurança da informação', 'Head of information security'),
  it: t('Director de sistemas de informação', 'Chief information officer'),
  digital: t('Responsável pelos canais digitais', 'Head of digital channels'),
  payments: t('Responsável pelos pagamentos', 'Head of payments'),
  cards: t('Responsável pelos cartões', 'Head of cards'),
  operations: t('Responsável pelas operações', 'Head of operations'),
  communication: t('Responsável pela comunicação', 'Head of communication'),
  treasury: t('Responsável pela tesouraria', 'Head of treasury'),
  procurement: t('Responsável pela gestão de fornecedores', 'Head of vendor management'),
  apps: t('Equipa de aplicações', 'Applications team'),
  network: t('Equipa de redes', 'Network team'),
  infra: t('Equipa de infra-estrutura', 'Infrastructure team'),
  identity: t('Equipa de identidades e acessos', 'Identity and access team'),
  data: t('Equipa de bases de dados', 'Database team'),
  integration: t('Equipa de integração', 'Integration team'),
  deputy: t('Substituto nomeado na escala', 'Deputy named on the rota'),
};
export const env = {
  prod: t('Produção', 'Production'),
  cloud: t('Produção, na nuvem', 'Production, in the cloud'),
  hosted: t('Produção, alojado no fornecedor', 'Production, hosted by the vendor'),
};
export const vendor = {
  a: t('Fornecedor A', 'Vendor A'), b: t('Fornecedor B', 'Vendor B'), c: t('Fornecedor C', 'Vendor C'),
  d: t('Fornecedor D', 'Vendor D'), operator: t('Operador da rede', 'Network operator'),
};
export const auth = {
  client: t('Palavra-passe e segundo factor', 'Password and second factor'),
  staff: t('Conta da Instituição e MFA resistente a phishing', "Institution's account and phishing-resistant MFA"),
  mutual: t('Certificados dos dois lados', 'Certificates on both sides'),
  key: t('Chave de API e certificado', 'API key and certificate'),
  pin: t('Cartão e PIN', 'Card and PIN'),
  none: t('Nenhuma, é público', 'None, it is public'),
  service: t('Conta de serviço com segredo rotativo', 'Service account with rotating secret'),
};
export const console_ = {
  gateway: t('Consola da gateway de APIs', 'API gateway console'),
  firewall: t('Consola da firewall', 'Firewall console'),
  identity: t('Consola de identidades', 'Identity console'),
  cloud: t('Consola da nuvem, com conta de emergência', 'Cloud console, with break-glass account'),
  payments: t('Consola de pagamentos', 'Payments console'),
  virtual: t('Consola de virtualização', 'Virtualisation console'),
  devices: t('Consola de protecção de postos e servidores', 'Endpoint protection console'),
};
