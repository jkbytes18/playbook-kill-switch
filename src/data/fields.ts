import { approvals, levelIds, ratings, sequenceIds, t, testResults, zones, type Endpoint, type Text } from './types.ts';

export const zoneNames: Record<(typeof zones)[number], Text> = {
  internet: t('Internet e canais digitais', 'Internet and digital channels'),
  client: t('Canais de clientes', 'Client channels'),
  partner: t('Parceiros e pagamentos', 'Partners and payments'),
  internal: t('Sistemas internos', 'Internal systems'),
};
export const ratingNames: Record<(typeof ratings)[number], Text> = {
  low: t('Baixa', 'Low'), medium: t('Média', 'Medium'), high: t('Alta', 'High'), critical: t('Crítica', 'Critical'),
};
export const approvalNames: Record<(typeof approvals)[number], Text> = {
  automatic: t('Automática', 'Automatic'), human: t('Pessoa de turno', 'Person on duty'), executive: t('Duas pessoas', 'Two people'),
};
export const testNames: Record<(typeof testResults)[number], Text> = {
  pass: t('Cumpriu o alvo', 'Met the target'), partial: t('Isolou com atraso', 'Isolated late'), fail: t('Falhou', 'Failed'), 'not-tested': t('Por testar', 'Not tested'),
};
const plain = (ids: readonly string[]): Text[] => ids.map((id) => t(id, id));

interface Field {
  label: Text;
  /** Guidance, used in the blank templates. */
  help: Text;
  options?: Text[];
}

/** Every register field, in template order. The record type makes a forgotten field a type error. */
export const fields: Record<keyof Endpoint, Field> = {
  id: { label: t('ID', 'ID'), help: t('EXT-001 ou INT-001. Nunca reutilize um número.', 'EXT-001 or INT-001. Never reuse a number.') },
  register: { label: t('Registo', 'Register'), help: t('Externo: acessível de fora. Interno: só de dentro.', 'External: reachable from outside. Internal: only from inside.'), options: [t('Externo', 'External'), t('Interno', 'Internal')] },
  group: { label: t('Grupo da ficha de isolamento', 'Isolation card group'), help: t('A ficha de isolamento que se aplica.', 'The isolation card that applies.') },
  name: { label: t('Nome', 'Name'), help: t('Nome que a equipa usa no dia-a-dia.', 'Name the team uses every day.') },
  zone: { label: t('Zona', 'Zone'), help: t('De onde é acessível.', 'Where it is reachable from.'), options: Object.values(zoneNames) },
  environment: { label: t('Ambiente', 'Environment'), help: t('Produção, testes, nuvem ou fornecedor.', 'Production, test, cloud or vendor.') },
  address: { label: t('Endereço', 'Address'), help: t('Nome, IP ou link. Torna o ficheiro sensível.', 'Name, IP or link. Makes the file sensitive.') },
  businessOwner: { label: t('Responsável de negócio', 'Business owner'), help: t('Função, não o nome da pessoa.', "Role, not the person's name.") },
  technicalOwner: { label: t('Responsável técnico', 'Technical owner'), help: t('Função, não o nome da pessoa.', "Role, not the person's name.") },
  deputy: { label: t('Substituto', 'Deputy'), help: t('Quem responde se o responsável não atender.', 'Who answers if the owner does not.') },
  vendor: { label: t('Fornecedor', 'Vendor'), help: t('Vazio se não houver. Guarde o contacto de emergência noutro local.', 'Empty if none. Keep the emergency contact elsewhere.') },
  exposure: { label: t('Quem consegue aceder', 'Who can reach it'), help: t('Seja concreto: toda a Internet, um parceiro, uma rede.', 'Be specific: the whole Internet, one partner, one network.') },
  authentication: { label: t('Autenticação', 'Authentication'), help: t('Como se acede. Nunca escreva segredos.', 'How people get in. Never write secrets.') },
  dataSensitivity: { label: t('Sensibilidade dos dados', 'Data sensitivity'), help: t('Pela pior exposição possível.', 'By the worst possible exposure.'), options: Object.values(ratingNames) },
  criticality: { label: t('Criticidade', 'Criticality'), help: t('Pelo efeito da sua indisponibilidade.', 'By the effect of an outage.'), options: Object.values(ratingNames) },
  aiAttacks: { label: t('Ataques com IA mais prováveis', 'Most likely AI attacks'), help: t('Os que levariam a isolar esta interface.', 'Those that would lead you to isolate this endpoint.') },
  reportingDuties: { label: t('Reportes que pode desencadear', 'Reports it may trigger'), help: t('Confirme com a equipa de conformidade.', 'Confirm with the compliance team.') },
  needs: { label: t('Depende de', 'Depends on'), help: t('IDs separados por vírgula.', 'IDs separated by commas.') },
  neededBy: { label: t('É necessária para', 'Needed by'), help: t('IDs que param se isolar esta.', 'IDs that stop if you isolate this one.') },
  inFlight: { label: t('Transacções em curso', 'Transactions in flight'), help: t('O que lhes acontece no momento do isolamento.', 'What happens to them at the moment of the isolation.') },
  level: { label: t('Nível', 'Level'), help: t('Menor nível que contém o ataque.', 'Lowest level that contains the attack.'), options: plain(levelIds) },
  sequence: { label: t('Sequência', 'Sequence'), help: t('Grupo de isolamento, de S0 a S6.', 'Isolation group, from S0 to S6.'), options: plain(sequenceIds) },
  primaryMethod: { label: t('Método principal', 'Primary method'), help: t('Uma acção já preparada e testada.', 'One action, prepared and tested in advance.') },
  alternativeMethod: { label: t('Método alternativo', 'Alternative method'), help: t('Deve funcionar se a consola principal falhar.', 'Must work if the main console fails.') },
  console: { label: t('Onde se executa', 'Where to run it'), help: t('Consola ou local físico.', 'Console or physical place.') },
  authorises: { label: t('Quem autoriza', 'Who authorises'), help: t('Função disponível 24 horas por dia.', 'Role available 24 hours a day.') },
  executes: { label: t('Quem executa', 'Who executes'), help: t('Função que tem o acesso agora.', 'Role that has the access now.') },
  approval: { label: t('Aprovação', 'Approval'), help: t('Automática, uma pessoa de turno ou duas pessoas.', 'Automatic, one person on duty or two people.'), options: Object.values(approvalNames) },
  targetMinutes: { label: t('Tempo alvo (minutos)', 'Target time (minutes)'), help: t('Da decisão até ao isolamento confirmado. Valide com testes.', 'From decision to confirmed isolation. Validate by testing.') },
  verifyOff: { label: t('Como confirmar o isolamento', 'How to confirm the isolation'), help: t('Um teste feito de fora do sistema.', 'A test made from outside the system.') },
  continuity: { label: t('Alternativa para continuar', 'Continuity alternative'), help: t('O que clientes e colegas usam entretanto.', 'What clients and colleagues use meanwhile.') },
  restoreOrder: { label: t('Ordem de reposição', 'Restore order'), help: t('Número maior do que o das interfaces de que depende.', 'Higher number than the endpoints it depends on.') },
  restoreConditions: { label: t('Condições para repor', 'Conditions to restore'), help: t('O que tem de estar confirmado antes de repor.', 'What must be confirmed before restoring.') },
  lastReview: { label: t('Última revisão', 'Last review'), help: t('Data no formato AAAA-MM-DD.', 'Date as YYYY-MM-DD.') },
  lastTest: { label: t('Último teste', 'Last test'), help: t('Data do último teste de isolamento. Vazio se nunca foi testado.', 'Date of the last isolation test. Empty if never tested.') },
  measuredMinutes: { label: t('Tempo medido (minutos)', 'Measured time (minutes)'), help: t('Tempo real no último teste.', 'Actual time in the last test.') },
  testResult: { label: t('Resultado do teste', 'Test result'), help: t('Compare o tempo medido com o alvo.', 'Compare the measured time with the target.'), options: Object.values(testNames) },
};
