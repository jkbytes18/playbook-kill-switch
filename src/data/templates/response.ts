import { signoff } from '../signoff.ts';
import { t } from '../types.ts';
import { checks, f, fields, h, list, numbered, p, pick, type Template } from './types.ts';

const never = t('Nunca dê palavras-passe, PIN ou códigos, nem a quem diga ser da equipa técnica.', 'Never give out passwords, PINs or codes, not even to someone who says they are from the technical team.');

export const csirtNotification: Template = {
  title: t('CSIRT Nacional e sectorial: notificação técnica', 'National and sector CSIRTs: technical notification'),
  file: t('notificacao-tecnica-csirt.docx', 'csirt-technical-notification.docx'),
  use: t('Incidente cibernético com impacto significativo. Envie cifrado sempre que tiver informação sensível.', 'Cyber incident with a significant impact. Send it encrypted whenever it holds sensitive information.'),
  ...signoff.csirts,
  sharing: t('O TLP que escolher. Sem escolha, TLP:AMBER', 'The TLP you choose. If none is chosen, TLP:AMBER'), deadlines: ['csirt-notice', 'csirt-monthly'], channel: 'national',
  blocks: [
    pickRow('TLP desta notificação', 'TLP of this notification', 'TLP:RED|TLP:AMBER+STRICT|TLP:AMBER|TLP:GREEN|TLP:CLEAR'),
    h('1. Quem notifica', '1. Who is notifying'),
    fields(
      f('Instituição', 'Institution', '[INSTITUIÇÃO]', '[INSTITUTION]'),
      f('Contacto 24/7', '24/7 contact', '[FUNÇÃO, TELEFONE, CORREIO]', '[ROLE, PHONE, EMAIL]'),
      f('Referência interna', 'Internal reference', '[REFERÊNCIA]', '[REFERENCE]'),
      pick('Fase', 'Stage', 'Primeira notificação|Actualização|Relatório mensal da resposta e resolução|Encerramento', 'First notification|Update|Monthly report on response and resolution|Closure'),
    ),
    h('2. Incidente e impacto', '2. Incident and impact'),
    fields(
      f('Ocorrência', 'Occurrence', '[DD/MM/AAAA HH:MM, UTC+2]', '[DD/MM/YYYY HH:MM, UTC+2]'),
      f('Detecção', 'Detection', '[DD/MM/AAAA HH:MM, UTC+2]', '[DD/MM/YYYY HH:MM, UTC+2]'),
      f('Tipo de incidente', 'Type of incident', '[TIPO]', '[TYPE]'),
      f('Resumo', 'Summary', '[DUAS OU TRÊS FRASES]', '[TWO OR THREE SENTENCES]'),
      f('Serviços afectados e duração', 'Services affected and duration', '[SERVIÇOS], [DURAÇÃO]', '[SERVICES], [DURATION]'),
      f('Utilizadores afectados', 'Users affected', '[NÚMERO, OU "POR APURAR"]', '[NUMBER, OR "NOT YET KNOWN"]'),
      f('Zona geográfica', 'Geographic area', '[PROVÍNCIAS OU PAÍSES]', '[PROVINCES OR COUNTRIES]'),
      f('Pode afectar outras instituições', 'May affect other institutions', '☐ Não\n☐ Sim: [COMO]', '☐ No\n☐ Yes: [HOW]'),
      f('Suspeita de uso de IA pelo atacante', 'Suspected use of AI by the attacker', '☐ Não\n☐ Sim: [SINAIS]', '☐ No\n☐ Yes: [SIGNS]'),
    ),
    h('3. IOCs, indicadores de compromisso', '3. IOCs, indicators of compromise'),
    p('Escreva endereços de forma a não abrirem com um toque, por exemplo: hxxps://exemplo[.]invalid. Junte listas longas em ficheiro CSV.', 'Write addresses so that they do not open with a tap, for example: hxxps://example[.]invalid. Attach long lists as a CSV file.'),
    fields(
      f('Endereços IP', 'IP addresses', '[IP], visto em [DATA E HORA], confiança [ALTA, MÉDIA OU BAIXA]', '[IP], seen on [DATE AND TIME], confidence [HIGH, MEDIUM OR LOW]'),
      f('Domínios e URL', 'Domains and URLs', '[DOMÍNIO], visto em [DATA E HORA], confiança [NÍVEL]', '[DOMAIN], seen on [DATE AND TIME], confidence [LEVEL]'),
      f('Ficheiros (SHA-256)', 'Files (SHA-256)', '[HASH], nome [FICHEIRO], confiança [NÍVEL]', '[HASH], name [FILE], confidence [LEVEL]'),
      f('Contas, correio ou telefones do atacante', 'Attacker accounts, email or phones', '[INDICADOR], confiança [NÍVEL]', '[INDICATOR], confidence [LEVEL]'),
    ),
    h('4. Técnicas MITRE ATT&CK', '4. MITRE ATT&CK techniques'),
    fields(
      f('Acesso inicial', 'Initial Access', '[ID E NOME DA TÉCNICA], prova: [PROVA]', '[TECHNIQUE ID AND NAME], evidence: [EVIDENCE]'),
      f('Movimento lateral', 'Lateral Movement', '[ID E NOME DA TÉCNICA], prova: [PROVA]', '[TECHNIQUE ID AND NAME], evidence: [EVIDENCE]'),
      f('Impacto', 'Impact', '[ID E NOME DA TÉCNICA], prova: [PROVA]', '[TECHNIQUE ID AND NAME], evidence: [EVIDENCE]'),
      f('Outra táctica', 'Other tactic', '[TÁCTICA], [ID E NOME DA TÉCNICA], prova: [PROVA]', '[TACTIC], [TECHNIQUE ID AND NAME], evidence: [EVIDENCE]'),
    ),
    h('5. Resposta', '5. Response'),
    fields(
      f('Medidas tomadas', 'Measures taken', '[MEDIDAS COM HORA]', '[MEASURES WITH TIME]'),
      f('Causa', 'Cause', '[CAUSA CONFIRMADA] ou "em investigação"', '[CONFIRMED CAUSE] or "under investigation"'),
      f('Apoio pedido', 'Support requested', '[APOIO] ou "nenhum"', '[SUPPORT] or "none"'),
      f('Outras entidades já notificadas', 'Other bodies already notified', '[ENTIDADE E HORA]', '[BODY AND TIME]'),
      f('Próxima actualização', 'Next update', '[DATA E HORA]', '[DATE AND TIME]'),
    ),
    checks(
      t('Não há dados de clientes, palavras-passe nem números de cartão nesta notificação', 'This notification holds no client data, passwords or card numbers'),
      t('O segredo bancário foi respeitado', 'Bank secrecy was respected'),
    ),
  ],
};

export const staffAlert: Template = {
  title: t('Colaboradores: alerta imediato', 'Staff: immediate alert'),
  file: t('colaboradores-alerta-imediato.docx', 'staff-immediate-alert.docx'),
  use: t('Logo que o isolamento esteja confirmado. Envie primeiro aos balcões e ao centro de contacto.', 'As soon as the isolation is confirmed. Send it first to branches and the contact centre.'),
  ...signoff.staff,
  sharing: t('Só colaboradores. TLP:AMBER+STRICT', 'Staff only. TLP:AMBER+STRICT'), deadlines: [],
  blocks: [
    p('Assunto: [SERVIÇO] suspenso desde as [HORA]. Leia agora', 'Subject: [SERVICE] suspended since [TIME]. Please read now'),
    p('Colegas,', 'Colleagues,'),
    p('Suspendemos [SERVIÇO OU SISTEMA] às [HORA], por decisão da equipa de resposta a incidentes.', 'We suspended [SERVICE OR SYSTEM] at [TIME], on the decision of the incident response team.'),
    h('O que funciona', 'What works'), p('[SISTEMAS E CANAIS DISPONÍVEIS]', '[AVAILABLE SYSTEMS AND CHANNELS]'),
    h('Faça de imediato', 'Do this now'),
    numbered(
      t('Pare de usar [SISTEMA]. Não tente voltar a entrar.', 'Stop using [SYSTEM]. Do not try to log in again.'),
      t('Deixe o computador ligado e não apague nada.', 'Leave your computer on and do not delete anything.'),
      t('Use [CANAL ALTERNATIVO] para comunicar.', 'Use [ALTERNATIVE CHANNEL] to communicate.'),
      t('Se viu algo estranho, ligue para [TELEFONE DO CSIRT].', 'If you saw anything unusual, call [CSIRT PHONE].'),
    ),
    h('Não faça', 'Do not'),
    list(
      never,
      t('Não comente o assunto fora da Instituição, nem nas redes sociais.', 'Do not discuss this outside the Institution or on social media.'),
      t('Não responda a jornalistas. Encaminhe para [PORTA-VOZ].', 'Do not answer journalists. Refer them to [SPOKESPERSON].'),
    ),
    p('Se um cliente perguntar, use só o guião aprovado: [ONDE ESTÁ O GUIÃO].', 'If a client asks, use only the approved script: [WHERE THE SCRIPT IS].'),
    p('Próxima informação até às [HORA].', 'Next update by [TIME].'),
    p('[NOME E FUNÇÃO]', '[NAME AND ROLE]'),
  ],
};

export const staffGuidance: Template = {
  title: t('Colaboradores: o que fazer e não fazer', 'Staff: what to do and not do'),
  file: t('colaboradores-fazer-e-nao-fazer.docx', 'staff-do-and-do-not.docx'),
  use: t('Uma página para afixar ou enviar enquanto durar o incidente.', 'One page to display or send while the incident lasts.'),
  ...signoff.staff,
  sharing: t('Só colaboradores. TLP:AMBER+STRICT', 'Staff only. TLP:AMBER+STRICT'), deadlines: [],
  blocks: [
    h('Faça', 'Do'),
    list(
      t('Confirme por chamada de volta qualquer pedido urgente de dinheiro, acesso ou reposição. A voz e o vídeo podem ser falsos.', 'Confirm by calling back any urgent request for money, access or restoration. Voice and video can be faked.'),
      t('Peça a palavra de código acordada.', 'Ask for the agreed code word.'),
      t('Use só os canais indicados: [CANAIS ALTERNATIVOS].', 'Use only the channels given: [ALTERNATIVE CHANNELS].'),
      t('Comunique de imediato ao CSIRT se clicou, abriu ou partilhou algo suspeito: [TELEFONE DO CSIRT]. Ninguém é punido por avisar.', 'Tell the CSIRT at once if you clicked, opened or shared something suspicious: [CSIRT PHONE]. Nobody is punished for reporting.'),
      t('Anote a hora e o que viu.', 'Write down the time and what you saw.'),
      t('Atenda os clientes com calma e siga o guião aprovado.', 'Serve clients calmly and follow the approved script.'),
    ),
    h('Não faça', 'Do not'),
    list(
      never,
      t('Não desligue, não reinicie nem limpe o computador, salvo indicação do CSIRT. Pode apagar provas.', 'Do not power off, restart or wipe your computer unless the CSIRT tells you to. You could destroy evidence.'),
      t('Não ligue dispositivos USB, discos ou telemóveis aos computadores.', 'Do not connect USB drives, disks or phones to computers.'),
      t('Não use correio pessoal nem outras aplicações para enviar trabalho.', 'Do not use personal email or other apps to send work.'),
      t('Não volte a ligar um sistema isolado, mesmo que pareça estar normal.', 'Do not reconnect an isolated system, even if it looks normal.'),
      t('Não prometa a clientes que está tudo bem, nem especule sobre a causa.', 'Do not promise clients that everything is fine, or speculate about the cause.'),
    ),
  ],
};

export const staffClosing: Template = {
  title: t('Colaboradores: mensagem de encerramento', 'Staff: closing message'),
  file: t('colaboradores-encerramento.docx', 'staff-closing-message.docx'),
  use: t('Só depois de a reposição estar autorizada e confirmada.', 'Only after the restoration is authorised and confirmed.'),
  ...signoff.staff,
  sharing: t('Só colaboradores. TLP:AMBER+STRICT', 'Staff only. TLP:AMBER+STRICT'), deadlines: [],
  blocks: [
    p('Assunto: [SERVIÇO] reposto', 'Subject: [SERVICE] restored'),
    p('Colegas,', 'Colleagues,'),
    p('[SERVIÇO OU SISTEMA] voltou a funcionar às [HORA] de [DATA].', '[SERVICE OR SYSTEM] has been working again since [TIME] on [DATE].'),
    h('O que muda', 'What changes'),
    list(
      t('[MUDANÇA, POR EXEMPLO NOVA PALAVRA-PASSE OU NOVO PASSO DE ACESSO]', '[CHANGE, FOR EXAMPLE A NEW PASSWORD OR A NEW LOGIN STEP]'),
      t('Continua limitado: [O QUE AINDA NÃO ESTÁ NORMAL].', 'Still limited: [WHAT IS NOT YET BACK TO NORMAL].'),
    ),
    h('Continue atento', 'Stay alert'),
    list(
      t('Nos próximos dias podem surgir contactos falsos sobre este assunto. Comunique-os: [TELEFONE DO CSIRT].', 'Over the next few days there may be fake contacts that mention this. Report them: [CSIRT PHONE].'),
      never,
      t('A regra de não comentar o assunto fora da Instituição mantém-se.', 'The rule on not discussing this outside the Institution still applies.'),
    ),
    p('Até [DATA], envie sugestões e indique o que correu mal, para [CONTACTO]. A revisão procura melhorar, não culpar.', 'Send suggestions and what went wrong by [DATE], to [CONTACT]. The review looks for improvements, not blame.'),
    p('Obrigado pelo vosso trabalho.', 'Thank you for your work.'),
    p('[NOME E FUNÇÃO]', '[NAME AND ROLE]'),
  ],
};

export const situationReport: Template = {
  title: t('Comissão Executiva, grupo, risco e conformidade: relatório de situação', 'Executive committee, group, risk and compliance: situation report'),
  file: t('relatorio-de-situacao.docx', 'situation-report.docx'),
  use: t('Uma página, à mesma hora, com o mesmo formato. Marque o que está confirmado e o que é suposição.', 'One page, at the same time, in the same format. Mark what is confirmed and what is assumed.'),
  ...signoff.situation,
  sharing: t('Quem precisa de decidir. TLP:AMBER+STRICT', 'Those who need to decide. TLP:AMBER+STRICT'), deadlines: [],
  blocks: [
    fields(
      f('Relatório n.º e hora', 'Report no. and time', '[NÚMERO], [DD/MM/AAAA HH:MM]', '[NUMBER], [DD/MM/YYYY HH:MM]'),
      f('Incidente', 'Incident', '[REFERÊNCIA E NOME CURTO]', '[REFERENCE AND SHORT NAME]'),
      pick('Gravidade', 'Severity', 'Crítico|Alto|Médio|Baixo', 'Critical|High|Medium|Low'),
      pick('Estado', 'Status', 'Em propagação|Contido|Em reposição|Encerrado', 'Spreading|Contained|Being restored|Closed'),
    ),
    h('1. Situação', '1. Situation'),
    fields(
      f('Confirmado', 'Confirmed', '[FACTOS]', '[FACTS]'),
      f('Provável, por confirmar', 'Likely, not confirmed', '[SUPOSIÇÕES]', '[ASSUMPTIONS]'),
      f('Mudou desde o último relatório', 'Changed since the last report', '[MUDANÇAS]', '[CHANGES]'),
    ),
    h('2. Impacto', '2. Impact'),
    fields(
      f('Serviços parados', 'Services down', '[SERVIÇO], desde [HORA]', '[SERVICE], since [TIME]'),
      f('Clientes e operações', 'Clients and operations', '[NÚMERO OU ESTIMATIVA]', '[NUMBER OR ESTIMATE]'),
      f('Dados ou dinheiro afectados', 'Data or money affected', '☐ Não há sinais\n☐ Por apurar\n☐ Sim: [O QUÊ]', '☐ No signs\n☐ Not yet known\n☐ Yes: [WHAT]'),
      f('Ligações partilhadas com o grupo ou parceiros', 'Connections shared with the group or partners', '[LIGAÇÃO E ESTADO]', '[CONNECTION AND STATUS]'),
    ),
    h('3. Isolamentos activos', '3. Active isolations'),
    fields(f('Interface, nível e hora', 'Endpoint, level and time', '[ID DO REGISTO], [N1 A N5], [HORA]', '[REGISTER ID], [N1 TO N5], [TIME]')),
    h('4. Prazos legais', '4. Legal deadlines'),
    fields(
      f('Indisponibilidade de pagamentos', 'Payment outage', 'Início: [HORA]. Preliminar: ☐ enviado às [HORA]. Intermédio: ☐ enviado às [HORA]', 'Start: [TIME]. Preliminary: ☐ sent at [TIME]. Interim: ☐ sent at [TIME]'),
      f('Incidente', 'Incident', 'Ocorrência: [DATA E HORA]. Limite do preliminar: [DATA E HORA]. ☐ Enviado', 'Occurrence: [DATE AND TIME]. Preliminary due: [DATE AND TIME]. ☐ Sent'),
      f('CSIRT Nacional e sectorial', 'National and sector CSIRTs', '☐ Notificado às [HORA]', '☐ Notified at [TIME]'),
      f('Clientes', 'Clients', 'Última mensagem: [HORA]. Próxima prometida: [HORA]', 'Last message: [TIME]. Next one promised: [TIME]'),
    ),
    h('5. Decisões e próximos passos', '5. Decisions and next steps'),
    fields(
      f('Decisão pedida', 'Decision needed', '[DECISÃO], até [HORA], por [QUEM]', '[DECISION], by [TIME], from [WHO]'),
      f('Próximas acções', 'Next actions', '[ACÇÃO], [RESPONSÁVEL], [HORA]', '[ACTION], [OWNER], [TIME]'),
      f('Próximo relatório', 'Next report', '[HORA]', '[TIME]'),
    ),
  ],
};

export const activationRecord: Template = {
  title: t('Kill switch: registo de activação', 'Kill switch: activation record'),
  file: t('kill-switch-registo-de-activacao.docx', 'kill-switch-activation-record.docx'),
  use: t('Uma folha por isolamento. Preencha-a durante a execução, à mão se for necessário. Não espere pelo registo para isolar.', 'One sheet per isolation. Fill it in as you carry it out, by hand if needed. Do not wait for the record before isolating.'),
  ...signoff.activation,
  sharing: t('Só a equipa de resposta. TLP:RED. Guarde como prova', 'Response team only. TLP:RED. Keep it as evidence'), deadlines: ['outage-preliminary', 'incident-preliminary'],
  blocks: [
    h('1. Motivo', '1. Reason'),
    fields(
      f('Incidente', 'Incident', '[REFERÊNCIA]', '[REFERENCE]'),
      f('Primeiro sinal: hora e quem viu', 'First sign: time and who saw it', '[HH:MM], [FUNÇÃO]', '[HH:MM], [ROLE]'),
      f('Ocorrência estimada', 'Estimated occurrence', '[DD/MM/AAAA HH:MM]', '[DD/MM/YYYY HH:MM]'),
      f('Sinais que justificam o isolamento', 'Signs that justify the isolation', '[SINAIS]', '[SIGNS]'),
      pick('Confiança', 'Confidence', 'Alta|Média|Baixa', 'High|Medium|Low'),
    ),
    h('2. Autorização', '2. Authorisation'),
    fields(
      f('Nível', 'Level', '☐ N1 ☐ N2 ☐ N3 ☐ N4 ☐ N5', '☐ N1 ☐ N2 ☐ N3 ☐ N4 ☐ N5'),
      f('Autorizado por', 'Authorised by', '[NOME, FUNÇÃO], às [HH:MM]', '[NAME, ROLE], at [HH:MM]'),
      f('Segunda pessoa, se for exigida', 'Second person, if required', '[NOME, FUNÇÃO], às [HH:MM]', '[NAME, ROLE], at [HH:MM]'),
      f('Identidade confirmada', 'Identity confirmed', '☐ Chamada de volta ☐ Palavra de código', '☐ Call-back ☐ Code word'),
      f('Sem resposta', 'No reply', 'Contactado: [FUNÇÃO], às [HH:MM]. Decidiu: [FUNÇÃO]', 'Contacted: [ROLE], at [HH:MM]. Decided by: [ROLE]'),
    ),
    h('3. Execução', '3. Execution'),
    fields(
      f('Interface: ID do registo e ficha', 'Endpoint: register ID and card', '[ID], [FICHA]', '[ID], [CARD]'),
      f('Provas guardadas antes', 'Evidence kept beforehand', '[O QUÊ E ONDE] ou "não, para não atrasar"', '[WHAT AND WHERE] or "no, to avoid delay"'),
      f('Início do isolamento', 'Isolation started', '[HH:MM:SS]', '[HH:MM:SS]'),
      f('Método', 'Method', '☐ Principal ☐ Alternativo: [PORQUÊ]', '☐ Primary ☐ Alternative: [WHY]'),
      f('Executado por: em N4, N5 e nos isolamentos mais sensíveis, pessoa diferente de quem autorizou', 'Carried out by: at N4, N5 and for the most sensitive isolations, someone other than the person who authorised', '[NOME, FUNÇÃO]', '[NAME, ROLE]'),
      f('Isolamento confirmado', 'Isolation confirmed', 'De fora: [HH:MM]. De dentro: [HH:MM]. Por: [NOME]', 'From outside: [HH:MM]. From inside: [HH:MM]. By: [NAME]'),
      f('Efeitos inesperados', 'Unexpected effects', '[EFEITOS] ou "nenhum"', '[EFFECTS] or "none"'),
    ),
    h('4. A seguir', '4. Next'),
    checks(
      t('Um serviço de pagamentos parou: o prazo da indisponibilidade começou a contar às [HH:MM]', 'A payment service stopped: the outage deadline started to run at [HH:MM]'),
      t('Clientes, balcões e centro de contacto avisados', 'Clients, branches and contact centre informed'),
      t('Parceiros da ligação interrompida avisados', 'Partners on the interrupted connection informed'),
      t('Monitorização reforçada nas interfaces que ficaram abertas', 'Heightened monitoring on endpoints left open'),
      t('Tempo total anotado no registo de interfaces: [MINUTOS]', 'Total time noted in the endpoint register: [MINUTES]'),
    ),
  ],
};

export const restoreAuthorisation: Template = {
  title: t('Kill switch: autorização de reposição', 'Kill switch: restoration authorisation'),
  file: t('kill-switch-autorizacao-de-reposicao.docx', 'kill-switch-restoration-authorisation.docx'),
  use: t('Antes de repor cada interface. Se uma resposta for "não", não reponha.', 'Before restoring each endpoint. If any answer is "no", do not restore.'),
  ...signoff.restore,
  sharing: t('Só a equipa de resposta. TLP:RED. Guarde como prova', 'Response team only. TLP:RED. Keep it as evidence'), deadlines: [],
  blocks: [
    fields(
      f('Interface: ID do registo e ficha', 'Endpoint: register ID and card', '[ID], [FICHA]', '[ID], [CARD]'),
      f('Isolada em', 'Isolated on', '[DD/MM/AAAA HH:MM], nível [N1 A N5]', '[DD/MM/YYYY HH:MM], level [N1 TO N5]'),
      f('Depende de', 'Depends on', '[INTERFACES], já repostas: ☐ Sim ☐ Não', '[ENDPOINTS], already restored: ☐ Yes ☐ No'),
    ),
    h('1. Condições', '1. Conditions'),
    checks(
      t('Sabe-se por onde entrou o atacante', 'It is known how the attacker got in'),
      t('Essa entrada está fechada e testada', 'That entry point is closed and tested'),
      t('Contas, chaves e segredos expostos foram renovados', 'Exposed accounts, keys and secrets were renewed'),
      t('Os sistemas foram verificados ou reconstruídos de uma cópia limpa', 'Systems were checked or rebuilt from a clean copy'),
      t('As provas estão guardadas', 'The evidence is kept'),
      t('O isolamento pode ser repetido em minutos', 'The isolation can be repeated in minutes'),
      t('As condições de reposição da ficha estão cumpridas', 'The restoration conditions on the card are met'),
    ),
    h('2. Parecer do CSIRT', '2. Opinion of the CSIRT'),
    fields(
      f('Risco que permanece', 'Remaining risk', '[RISCO]', '[RISK]'),
      f('Monitorização necessária e durante quanto tempo', 'Monitoring needed and for how long', '[MONITORIZAÇÃO], [PERÍODO]', '[MONITORING], [PERIOD]'),
      f('Parecer', 'Opinion', '☐ Repor ☐ Repor com limites: [LIMITES] ☐ Não repor', '☐ Restore ☐ Restore with limits: [LIMITS] ☐ Do not restore'),
      f('Assinatura', 'Signature', '[NOME, FUNÇÃO, DATA E HORA]', '[NAME, ROLE, DATE AND TIME]'),
    ),
    p('Um parecer contrário leva a decisão ao nível superior.', 'An opinion against it takes the decision one level up.'),
    h('3. Parecer do CISO, em N4, N5, nos isolamentos mais sensíveis, acima da tolerância e se quem decide dirigir a equipa que isolou', '3. Opinion of the CISO, at N4, N5, for the most sensitive isolations, above tolerance and if the decision-maker leads the team that isolated it'),
    fields(
      f('Parecer', 'Opinion', '☐ Favorável ☐ Favorável com condições: [CONDIÇÕES] ☐ Desfavorável', '☐ In favour ☐ In favour with conditions: [CONDITIONS] ☐ Against'),
      f('Assinatura', 'Signature', '[NOME, FUNÇÃO, DATA E HORA]', '[NAME, ROLE, DATE AND TIME]'),
    ),
    h('4. Decisão', '4. Decision'),
    fields(
      f('Decisão', 'Decision', '☐ Autorizo ☐ Não autorizo: [RAZÃO]', '☐ Authorised ☐ Not authorised: [REASON]'),
      f('Quem decide', 'Who decides', '[NOME, FUNÇÃO, DATA E HORA]', '[NAME, ROLE, DATE AND TIME]'),
      f('Risco residual aceite', 'Residual risk accepted', '☐ Dentro da tolerância ☐ Acima: decidido por [FUNÇÃO]', '☐ Within tolerance ☐ Above: decided by [ROLE]'),
      f('Parceiro ou operador, se a ligação for dele', 'Partner or operator, if the connection is theirs', '[NOME, ENTIDADE, DATA E HORA]', '[NAME, ORGANISATION, DATE AND TIME]'),
      f('Identidade confirmada', 'Identity confirmed', '☐ Chamada de volta ☐ Palavra de código', '☐ Call-back ☐ Code word'),
    ),
    h('5. Reposição', '5. Restoration'),
    fields(
      f('Teste fechado', 'Closed test', '[HH:MM], resultado [RESULTADO]', '[HH:MM], result [RESULT]'),
      f('Aberta a poucos utilizadores', 'Opened to a few users', '[HH:MM], limites [LIMITES]', '[HH:MM], limits [LIMITS]'),
      f('Aberta a todos', 'Opened to everyone', '[HH:MM]', '[HH:MM]'),
      f('Clientes e parceiros avisados', 'Clients and partners informed', '[HH:MM]', '[HH:MM]'),
    ),
  ],
};

function pickRow(pt: string, en: string, options: string) {
  return fields(pick(pt, en, options, options));
}
