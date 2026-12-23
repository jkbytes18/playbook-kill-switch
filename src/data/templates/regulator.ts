import { t } from '../types.ts';
import { f, fields, h, p, pick, type Template } from './types.ts';

/** Same fields, order and numbering as the official forms: L-03 (Annex I) and L-05 (annex). */
const sharing = t('Só o Banco de Moçambique e quem trata do incidente. TLP:AMBER+STRICT', 'Only Banco de Moçambique and those handling the incident. TLP:AMBER+STRICT');
const official = p(
  'Este modelo prepara o conteúdo. O envio faz-se com o modelo oficial do Banco de Moçambique, pelo canal indicado.',
  'This template prepares the content. The report itself is sent on the official Banco de Moçambique form, which is in Portuguese, through the channel shown.',
);
const identification = fields(
  f('Código da Instituição', 'Institution code', '[CÓDIGO]', '[CODE]'),
  f('Ano económico', 'Financial year', '[ANO]', '[YEAR]'),
  f('Data', 'Date', '[DD/MM/AAAA]', '[DD/MM/YYYY]'),
  f('Hora de reporte ao Banco de Moçambique', 'Time reported to Banco de Moçambique', '[HH:MM]', '[HH:MM]'),
);
const contacts = fields(
  f('Contacto 1: nome e cargo', 'Contact 1: name and position', '[NOME], [CARGO]', '[NAME], [POSITION]'),
  f('Contacto 1: correio e telefone', 'Contact 1: email and phone', '[CORREIO], [TELEFONE]', '[EMAIL], [PHONE]'),
  f('Contacto 2, se disponível: nome e cargo', 'Contact 2, if available: name and position', '[NOME], [CARGO]', '[NAME], [POSITION]'),
  f('Contacto 2: correio e telefone', 'Contact 2: email and phone', '[CORREIO], [TELEFONE]', '[EMAIL], [PHONE]'),
);
const other = ['Outros: [ESPECIFICAR]', 'Other: [SPECIFY]'] as const;
const pickOther = (pt: string, en: string, a: string, b: string) => pick(pt, en, `${a}|${other[0]}`, `${b}|${other[1]}`);

export const outageReport: Template = {
  title: t('Banco de Moçambique: indisponibilidade de pagamentos', 'Banco de Moçambique: payment outage'),
  file: t('reporte-indisponibilidade-pagamentos.docx', 'payment-outage-report.docx'),
  use: t('Comece a preencher no minuto do corte. Aos 10 minutos de paragem, restam só 5 para enviar o preliminar.', 'Start filling it in the minute you cut. Once the outage reaches 10 minutes, only 5 are left to send the preliminary report.'),
  prepares: t('Responsável pelos pagamentos', 'Head of payments'),
  approves: t('Responsável de turno do CSIRT, com autorização dada antes do incidente', 'CSIRT on-duty lead, authorised before the incident'),
  sharing, deadlines: ['outage-preliminary', 'outage-interim'], channel: 'bdm-outage',
  blocks: [
    official,
    h('Identificação', 'Identification'), identification,
    h('Detalhes de contacto', 'Contact details'), contacts,
    h('I. Reporte preliminar', 'I. Preliminary report'),
    fields(
      f('1. Plataforma, sistema ou infra-estrutura afectada', '1. Platform, system or infrastructure affected', '[SISTEMA]', '[SYSTEM]'),
      f('2. Data e hora de início da ocorrência', '2. Date and time the event started', '[DD/MM/AAAA HH:MM]', '[DD/MM/YYYY HH:MM]'),
      f('3. Breve descrição da anomalia ou indisponibilidade', '3. Short description of the anomaly or outage', '[SERVIÇO] está indisponível desde as [HORA]. [CORTE PREVENTIVO DECIDIDO PELA INSTITUIÇÃO OU FALHA].', '[SERVICE] has been unavailable since [TIME]. [PRECAUTIONARY SHUTDOWN DECIDED BY THE INSTITUTION, OR FAILURE].'),
      f('4. Impacto preliminar da ocorrência', '4. Preliminary impact of the event', '[CANAIS PARADOS]. Continuam a funcionar: [CANAIS DISPONÍVEIS].', '[CHANNELS DOWN]. Still working: [AVAILABLE CHANNELS].'),
    ),
    h('II. Reporte intermédio', 'II. Interim report'),
    fields(
      f('1. Data e hora do início da ocorrência', '1. Date and time the event started', '[DD/MM/AAAA HH:MM]', '[DD/MM/YYYY HH:MM]'),
      f('2. Data e hora do reporte inicial', '2. Date and time of the first report', '[DD/MM/AAAA HH:MM]', '[DD/MM/YYYY HH:MM]'),
      f('3. Plataforma, sistema ou infra-estrutura afectada', '3. Platform, system or infrastructure affected', '[SISTEMA]', '[SYSTEM]'),
      f('4. Tipo de anomalia identificada', '4. Type of anomaly identified', '[TIPO]', '[TYPE]'),
      f('5. Serviços de pagamentos afectados', '5. Payment services affected', '[SERVIÇOS]', '[SERVICES]'),
      f('6. Número estimado de clientes afectados, quando aplicável', '6. Estimated number of clients affected, when applicable', '[NÚMERO]', '[NUMBER]'),
      f('7. Descrição da anomalia ou incidente', '7. Description of the anomaly or incident', '[O QUE SE SABE ATÉ AGORA]', '[WHAT IS KNOWN SO FAR]'),
      f('8. Impacto da anomalia ou incidente', '8. Impact of the anomaly or incident', '[IMPACTO]', '[IMPACT]'),
      f('9. Causa do incidente', '9. Cause of the incident', '[CAUSA CONFIRMADA] ou "em investigação"', '[CONFIRMED CAUSE] or "under investigation"'),
      f('10. Plano de acção imediato', '10. Immediate action plan', '[ACÇÕES, RESPONSÁVEIS E HORAS]', '[ACTIONS, OWNERS AND TIMES]'),
      f('11. Tempo total de indisponibilidade do serviço', '11. Total time the service was unavailable', '[HH:MM] ou "ainda indisponível"', '[HH:MM] or "still unavailable"'),
      f('12. Data e hora da reposição do serviço', '12. Date and time the service was restored', '[DD/MM/AAAA HH:MM] ou "previsão: [HORA]"', '[DD/MM/YYYY HH:MM] or "expected: [TIME]"'),
      f('13. Medidas de mitigação e prevenção adoptadas ou a adoptar', '13. Mitigation and prevention measures taken or planned', '[MEDIDAS]', '[MEASURES]'),
      f('14. Outras informações relevantes', '14. Other relevant information', '[INFORMAÇÃO]', '[INFORMATION]'),
    ),
  ],
};

export const incidentPreliminary: Template = {
  title: t('Banco de Moçambique: relatório preliminar do incidente', 'Banco de Moçambique: preliminary incident report'),
  file: t('incidente-relatorio-preliminar.docx', 'incident-preliminary-report.docx'),
  use: t('Incidentes de nível médio, alto ou crítico. Escreva só o que está confirmado e diga o que falta apurar.', 'Incidents at medium, high or critical level. Write only what is confirmed, and say what is still unknown.'),
  prepares: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead'), approves: t('Conformidade', 'Compliance'),
  sharing, deadlines: ['incident-preliminary'], channel: 'bdm-incident',
  blocks: [
    official,
    h('Identificação do incidente', 'Incident identification'), identification,
    h('A. Relatório preliminar', 'A. Preliminary report'),
    contacts,
    fields(
      f('Data da ocorrência', 'Date of occurrence', '[DD/MM/AAAA]', '[DD/MM/YYYY]'),
      f('Hora da ocorrência, não da detecção', 'Time of occurrence, not of detection', '[HH:MM]', '[HH:MM]'),
      pick('Tipo de incidente', 'Type of incident', 'Tecnológico|Cibernético', 'Technology|Cyber'),
      f('Descrição do incidente', 'Description of the incident', 'O que aconteceu: [DESCRIÇÃO]\nQuando foi detectado: [DD/MM/AAAA HH:MM]\nServiços afectados: [SERVIÇOS]\nImpacto provável: [IMPACTO]\nO que já foi feito: [MEDIDAS]\nO que falta apurar: [PONTOS EM ABERTO]', 'What happened: [DESCRIPTION]\nWhen it was detected: [DD/MM/YYYY HH:MM]\nServices affected: [SERVICES]\nLikely impact: [IMPACT]\nWhat has been done: [MEASURES]\nWhat is still unknown: [OPEN POINTS]'),
    ),
  ],
};

export const incidentInterim: Template = {
  title: t('Banco de Moçambique: relatório intermédio do incidente', 'Banco de Moçambique: interim incident report'),
  file: t('incidente-relatorio-intermedio.docx', 'incident-interim-report.docx'),
  use: t('Descrição detalhada do incidente e do impacto. Volte a enviar se houver informação nova relevante.', 'Detailed description of the incident and its impact. Send it again if there is relevant new information.'),
  prepares: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead'), approves: t('Conformidade', 'Compliance'),
  sharing, deadlines: ['incident-interim', 'incident-short'], channel: 'bdm-incident',
  blocks: [
    official,
    h('Identificação do incidente', 'Incident identification'), identification,
    h('B. Relatório intermédio', 'B. Interim report'),
    fields(
      pickOther('1. Informações sobre a origem', '1. Information on the origin', 'Trabalhador|Provedores de serviço|Hackers|Utente do serviço|Desconhecido', 'Employee|Service providers|Hackers|Service user|Unknown'),
      f('2. Relação com outro incidente já reportado', '2. Link to another incident already reported', '☐ Não\n☐ Sim: [DETALHES, DATA E HORA]', '☐ No\n☐ Yes: [DETAILS, DATE AND TIME]'),
      pickOther('3. Componentes afectados', '3. Components affected',
        'Estações de trabalho|Sistemas operativos|Sistemas principais, que suportam o negócio|Sistemas periféricos, que suportam o controlo e o suporte|Canais digitais|Gestão de dados e armazenamento|Aplicações de escritório|Correio electrónico|Redes e telecomunicações|Servidores|Componentes de middleware',
        'Workstations|Operating systems|Main systems, which support the business|Peripheral systems, which support control and support areas|Digital channels|Data management and storage|Office applications|Email|Networks and telecommunications|Servers|Middleware components'),
      pickOther('4.1. Áreas de negócio afectadas', '4.1. Business areas affected',
        'Finanças e contabilidade|Área comercial|Mercados financeiros|Canais digitais e electrónicos|Gestão de operações|Tesouraria|Gestão de crédito',
        'Finance and accounting|Commercial area|Financial markets|Digital and electronic channels|Operations|Treasury|Credit management'),
      pickOther('4.2. Áreas de controlo afectadas', '4.2. Control areas affected', 'Risco|Compliance|Auditoria interna|Controlo interno|Segurança de sistemas ou cibernética|Gestão de fraudes', 'Risk|Compliance|Internal audit|Internal control|System or cyber security|Fraud management'),
      pickOther('4.3. Áreas de suporte afectadas', '4.3. Support areas affected', 'Recursos humanos|Tecnologia de informação|Aquisição de bens e serviços|Jurídico|Gestão de reclamações de clientes|Marketing', 'Human resources|Information technology|Procurement|Legal|Client complaints|Marketing'),
      pickOther('5. Natureza: incidente tecnológico', '5. Nature: technology incident', 'Problemas com sistemas: [QUAL]|Falhas de equipamento: [QUAL]|Falha ou interrupção da rede de comunicações: [QUAL]', 'System problems: [WHICH]|Equipment failures: [WHICH]|Communications network failure or interruption: [WHICH]'),
      pickOther('5. Natureza: incidente cibernético', '5. Nature: cyber incident',
        'Conteúdo abusivo: [QUAL]|Código malicioso: [QUAL]|Recolha de informações: [QUAL]|Tentativa de intrusão: [QUAL]|Intrusão: [QUAL]|Disponibilidade: [QUAL]|Comprometimento de informações: [QUAL]|Fraude: [QUAL]|APT, ameaça persistente avançada',
        'Abusive content: [WHICH]|Malicious code: [WHICH]|Information gathering: [WHICH]|Intrusion attempt: [WHICH]|Intrusion: [WHICH]|Availability: [WHICH]|Information compromise: [WHICH]|Fraud: [WHICH]|APT, advanced persistent threat'),
      pick('6. Gravidade', '6. Severity', 'Crítico|Alto|Médio', 'Critical|High|Medium'),
      f('7. Acções ou respostas da Instituição', '7. Actions or responses by the Institution', '[ACÇÕES COM DATA E HORA]', '[ACTIONS WITH DATE AND TIME]'),
      pickOther('8. Incidente identificado por', '8. Incident identified by', 'Segurança cibernética ou de sistemas|Tecnologias de informação|Auditoria interna|Auditoria externa|Prestador de serviços|Cliente|Trabalhador', 'Cyber or system security|Information technology|Internal audit|External audit|Service provider|Client|Employee'),
      f('9.1. Impacto na reputação', '9.1. Impact on reputation', 'Visibilidade: ☐ Nacional ☐ Internacional\nCobertura na comunicação social: ☐ Não ☐ Sim: [QUAL]\nReclamações: ☐ Recorrentes ☐ Significativas ☐ Pontuais ☐ Esporádicas e isoladas', 'Visibility: ☐ National ☐ International\nMedia coverage: ☐ No ☐ Yes: [WHICH]\nComplaints: ☐ Recurring ☐ Significant ☐ Occasional ☐ Sporadic and isolated'),
      pickOther('9.2. Impacto financeiro, em % dos fundos próprios de base (Tier 1)', '9.2. Financial impact, as % of Tier 1 base own funds', '0,50% ou mais|De 0,20% a menos de 0,50%|De 0,10% a menos de 0,20%|Menos de 0,10%', '0.50% or more|0.20% to under 0.50%|0.10% to under 0.20%|Under 0.10%'),
      f('9.3. Impacto operacional', '9.3. Operational impact', '☐ Serviços críticos parados além do SLA ou RTO: [SERVIÇOS E HORAS]\n☐ Clientes afectados: [NÚMERO OU %]\nA resolução implica: ☐ Plano de continuidade ☐ Recursos externos ☐ Recursos internos ☐ Outros: [ESPECIFICAR]', '☐ Critical services down beyond the SLA or RTO: [SERVICES AND HOURS]\n☐ Clients affected: [NUMBER OR %]\nResolution involves: ☐ Continuity plan ☐ External resources ☐ Internal resources ☐ Other: [SPECIFY]'),
      f('10. O incidente teve origem num provedor de serviços', '10. The incident originated at a service provider', '☐ Não\n☐ Sim: [PROVEDOR]', '☐ No\n☐ Yes: [PROVIDER]'),
      f('11. O incidente foi resolvido', '11. The incident is resolved', '☐ Sim. Medidas tomadas: [MEDIDAS]\n☐ Não. Acções de remediação propostas: [ACÇÕES]', '☐ Yes. Measures taken: [MEASURES]\n☐ No. Proposed remediation actions: [ACTIONS]'),
    ),
  ],
};

export const incidentFinal: Template = {
  title: t('Banco de Moçambique: relatório final do incidente', 'Banco de Moçambique: final incident report'),
  file: t('incidente-relatorio-final.docx', 'incident-final-report.docx'),
  use: t('Causa raiz, resultado da investigação, remediação e lições. Se o incidente não estiver resolvido, envie também um plano de acção no mesmo prazo.', 'Root cause, result of the investigation, remediation and lessons. If the incident is not resolved, also send an action plan by the same deadline.'),
  prepares: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead'), approves: t('Conformidade e administrador responsável', 'Compliance and the executive responsible'),
  sharing, deadlines: ['incident-final', 'incident-short'], channel: 'bdm-incident',
  blocks: [
    official,
    h('Identificação do incidente', 'Incident identification'), identification,
    h('C. Relatório final: 1. Ordem sequencial dos eventos', 'C. Final report: 1. Sequence of events'),
    fields(
      f('1.1. Duração da interrupção', '1.1. Length of the interruption', '[HH:MM]', '[HH:MM]'),
      f('1.2. Descrição da origem', '1.2. Description of the origin', '[ORIGEM]', '[ORIGIN]'),
      pickOther('1.3. Vector de entrada', '1.3. Entry vector',
        'Agente interno|Agente externo, provedor de serviços|Desastre natural|Falha de energia eléctrica|Falha de telecomunicações|Equipamentos da infra-estrutura tecnológica|Internet|Mensagem instantânea|Telefone|Competências administrativas|Correio electrónico|Dispositivos não autorizados|Dispositivos perdidos ou roubados|Redes sociais|Vulnerabilidades de segurança|Phishing ou janelas em formulários Web|Engenharia social|Ameaça interna mal-intencionada|Spoofing|Ataque baseado em identidade|Injecção de código',
        'Internal agent|External agent, service provider|Natural disaster|Power failure|Telecommunications failure|Technology infrastructure equipment|Internet|Instant message|Telephone|Administrative powers|Email|Unauthorised devices|Lost or stolen devices|Social media|Security vulnerabilities|Phishing or pop-ups in web forms|Social engineering|Malicious insider|Spoofing|Identity-based attack|Code injection'),
      pickOther('1.4. Vulnerabilidades ou fraquezas expostas', '1.4. Vulnerabilities or weaknesses exposed',
        'Equipamento obsoleto|Software não actualizado|Gestão inadequada de patches|Gestão inadequada de contas privilegiadas|Protecção inadequada de correio ou navegador|Defesas inadequadas contra malware|Gestão inadequada de acessos|Configuração insegura de hardware|Configuração insegura de software|Perímetro de segurança mal configurado|Controlo inadequado de portas, protocolos e serviços|Cópias de segurança inadequadas|Dispositivos de rede não seguros|Segurança inadequada das aplicações|Defesa DDoS inadequada|Testes de penetração e de segurança inadequados|Segmentação de rede inadequada|Falta de consciencialização ou conformidade da equipa|Manutenção e monitorização inadequadas de registos|Falta de pessoal|Criptografia fraca',
        'Obsolete equipment|Software not updated|Poor patch management|Poor privileged account management|Poor email or browser protection|Poor malware defences|Poor access management|Insecure hardware configuration|Insecure software configuration|Badly configured security perimeter|Poor control of ports, protocols and services|Inadequate backups|Insecure network devices|Poor application security|Poor DDoS defence|Inadequate penetration and security testing|Poor network segmentation|Lack of staff awareness or compliance|Poor log maintenance and monitoring|Lack of staff|Weak cryptography'),
      f('1.5. Foi escalado à gestão de topo ou ao grupo', '1.5. It was escalated to top management or the group', '☐ Não\n☐ Sim: [A QUEM E COM QUE PAPEL]', '☐ No\n☐ Yes: [TO WHOM AND IN WHICH ROLE]'),
      f('1.6. Partes interessadas informadas ou envolvidas', '1.6. Stakeholders informed or involved', '☐ Não\n☐ Sim: [QUEM E COMO]', '☐ No\n☐ Yes: [WHO AND HOW]'),
      f('1.7. Medidas de escalonamento, aprovações pedidas e razões', '1.7. Escalation measures, approvals requested and reasons', '[MEDIDAS, INCLUINDO O CORTE E QUEM AUTORIZOU]', '[MEASURES, INCLUDING THE SHUTDOWN AND WHO AUTHORISED IT]'),
      f('1.8. Obrigou a activar a gestão de crise', '1.8. It required crisis management', '☐ Não\n☐ Sim: ☐ Plano de resposta a incidentes ☐ Seguros ☐ Plano de emergência ☐ Outros: [ESPECIFICAR]', '☐ No\n☐ Yes: ☐ Incident response plan ☐ Insurance ☐ Emergency plan ☐ Other: [SPECIFY]'),
      pickOther('1.9. Quem lidera a investigação', '1.9. Who leads the investigation', 'A instituição|Provedor do serviço|Autoridades policiais ou outras agências de segurança', 'The institution|Service provider|Police or other security agencies'),
      pickOther('1.10. Quem lidera a remediação', '1.10. Who leads the remediation', 'A instituição|Provedor do serviço', 'The institution|Service provider'),
      f('1.11. Factores, causa e efeitos do incidente', '1.11. Factors, cause and effects of the incident', '[CAUSA RAIZ E EFEITOS]', '[ROOT CAUSE AND EFFECTS]'),
      f('1.12. O plano de acção foi cumprido na totalidade', '1.12. The action plan was fully carried out', '☐ Sim\n☐ Não: [RAZÕES]', '☐ Yes\n☐ No: [REASONS]'),
      f('1.13. Acções correctivas para evitar repetição', '1.13. Corrective actions to avoid a repeat', '☐ Não\n☐ Sim: [ETAPAS A LONGO PRAZO]', '☐ No\n☐ Yes: [LONG-TERM STEPS]'),
    ),
    h('2. Avaliação final e remediação', '2. Final assessment and remediation'),
    fields(
      f('2.1. Perdas financeiras directas e indirectas, em meticais', '2.1. Direct and indirect financial losses, in meticais', '[VALOR]', '[AMOUNT]'),
      f('2.2. Conclusão sobre a causa', '2.2. Conclusion on the cause', '[CONCLUSÃO]', '[CONCLUSION]'),
      f('2.3. Incidentes com a mesma causa raiz nos últimos 12 meses', '2.3. Incidents with the same root cause in the last 12 months', '[RESUMO] ou "nenhum"', '[SUMMARY] or "none"'),
      f('2.4. Outras informações, incluindo lições aprendidas', '2.4. Other information, including lessons learned', '[INFORMAÇÃO]', '[INFORMATION]'),
      f('2.5. Clientes, público ou outros reguladores foram notificados', '2.5. Clients, the public or other regulators were notified', '☐ Não\n☐ Sim: [COMO]', '☐ No\n☐ Yes: [HOW]'),
      f('2.6. O incidente foi resolvido', '2.6. The incident is resolved', '☐ Sim, em [DD/MM/AAAA]\n☐ Não. Segue o plano de acção', '☐ Yes, on [DD/MM/YYYY]\n☐ No. The action plan follows'),
    ),
    h('Plano de acção, se não estiver resolvido', 'Action plan, if not resolved'),
    fields(
      f('Acção de remediação 1', 'Remediation action 1', '[ACÇÃO]. Prazo: [DATA]. Estado: [ESTADO]. Observações: [TEXTO]', '[ACTION]. Deadline: [DATE]. Status: [STATUS]. Notes: [TEXT]'),
      f('Acção de remediação 2', 'Remediation action 2', '[ACÇÃO]. Prazo: [DATA]. Estado: [ESTADO]. Observações: [TEXTO]', '[ACTION]. Deadline: [DATE]. Status: [STATUS]. Notes: [TEXT]'),
      f('Acção de remediação 3', 'Remediation action 3', '[ACÇÃO]. Prazo: [DATA]. Estado: [ESTADO]. Observações: [TEXTO]', '[ACTION]. Deadline: [DATE]. Status: [STATUS]. Notes: [TEXT]'),
    ),
  ],
};

export const instantNotice: Template = {
  title: t('Entidade gestora: pagamentos instantâneos parados', 'Managing entity: instant payments down'),
  file: t('aviso-pagamentos-instantaneos.docx', 'instant-payments-notice.docx'),
  use: t('Indisponibilidade imprevista por mais de 30 minutos. Só para participantes no sistema de pagamentos instantâneos.', 'Unplanned outage of more than 30 minutes. Only for participants in the instant payment system.'),
  prepares: t('Responsável pelos pagamentos', 'Head of payments'), approves: t('Responsável de turno do CSIRT', 'CSIRT on-duty lead'),
  sharing: t('Entidade gestora. TLP:AMBER', 'Managing entity. TLP:AMBER'), deadlines: ['instant-outage'],
  blocks: [
    fields(
      f('Instituição', 'Institution', '[INSTITUIÇÃO]', '[INSTITUTION]'),
      f('Serviço indisponível', 'Service unavailable', '[SERVIÇO]', '[SERVICE]'),
      f('Início', 'Start', '[DD/MM/AAAA HH:MM]', '[DD/MM/YYYY HH:MM]'),
      pick('Tipo', 'Type', 'Falta de conectividade dos sistemas|Indisponibilidade aplicacional|Corte preventivo decidido pela Instituição', 'Loss of system connectivity|Application unavailable|Precautionary shutdown decided by the Institution'),
      f('Operações pendentes', 'Pending operations', '[COMO ESTÃO A SER TRATADAS]', '[HOW THEY ARE BEING HANDLED]'),
      f('Reposição prevista', 'Expected restoration', '[HORA] ou "ainda sem previsão"', '[TIME] or "no estimate yet"'),
      f('Próxima actualização', 'Next update', '[HORA]', '[TIME]'),
      f('Contacto', 'Contact', '[FUNÇÃO E TELEFONE]', '[ROLE AND PHONE]'),
    ),
    p('Clientes informados às [HORA], por [CANAIS].', 'Clients informed at [TIME], through [CHANNELS].'),
  ],
};
