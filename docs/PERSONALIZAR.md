# Adaptar o playbook à sua organização

[English](CUSTOMISING.md) | [Voltar ao início](../README.md)

Este guia é para quem vai copiar o sítio e adaptá-lo. As partes 1 a 3 precisam de alguém com experiência em Git e no terminal. A parte 4 precisa das equipas do CSIRT, jurídica, de conformidade e de comunicação.

## 1. Decidir onde ficam os dados reais

Decida isto antes de qualquer outro passo.

| Opção | Como funciona | Quando escolher |
|---|---|---|
| **A. Sítio com exemplos** (recomendada) | O sítio explica o método e mantém os exemplos fictícios. Os registos reais ficam nos modelos de Excel e Word, guardados em equipamentos da organização | Quase sempre. É para isto que o projecto foi feito e testado |
| **B. Sítio interno com dados reais** | Uma cópia privada, só acessível dentro da organização e com autenticação | Só com uma avaliação de segurança própria |

Nunca coloque dados reais numa cópia pública. Um fork de um repositório público é público, e apagar um ficheiro não o apaga do histórico do Git.

**Se escolher a opção B:**

- A compilação recusa intencionalmente endereços e números que pareçam reais. A regra está em `isReservedAddress` e `looksReal`, no ficheiro `scripts/lib/validate.ts`. Mude-a só na cópia privada.
- Defina `offline: false` em `src/data/site.ts`. Caso contrário, cada dispositivo guarda uma cópia do sítio, que se pode abrir sem autenticação.
- Mude os avisos `example` e `exampleNotice` em `src/i18n/pt.ts` e `src/i18n/en.ts`, que indicam que os dados são inventados.
- Lembre-se de que o PDF e o ficheiro de pesquisa também contêm esses dados.
- O projecto não inclui autenticação. Tem de a acrescentar no alojamento e de a testar.
- Tenha uma cópia em papel ou noutro sistema. Num ataque, o sítio interno também pode ficar inacessível.

## 2. Criar a sua cópia

**Cópia pública:** use o botão "Fork" no GitHub.

**Cópia privada:** crie um repositório privado vazio e envie o código para lá.

```sh
git clone https://github.com/CONTA-DE-ORIGEM/playbook-kill-switch.git
cd playbook-kill-switch
git remote rename origin upstream
git remote add origin https://github.com/A-SUA-CONTA/O-SEU-REPOSITORIO.git
git push -u origin main
```

Depois, prepare o computador:

```sh
npm ci --ignore-scripts
npx playwright install chromium webkit
npm run dev
```

Crie também um ficheiro `.neutrality-terms` na raiz, com um termo por linha. São nomes que nunca devem aparecer no sítio nem no histórico, por exemplo os nomes internos de sistemas ou de fornecedores. O Git ignora este ficheiro. Sem ele, `npm run scan` e `npm run gate` falham. Não inclua na lista o nome que quer mostrar no sítio.

## 3. Mudar a identidade

| O que mudar | Onde |
|---|---|
| Endereço público, versão, data de revisão e uso sem Internet | `src/data/site.ts` |
| Nome do sítio, título e frase de independência | `siteName`, `fullTitle` e `independence` em `src/i18n/pt.ts` e `en.ts` |
| Título e introdução da página inicial | `src/content/pt/home.mdx`, `src/content/en/home.mdx` e `src/data/home.ts` |
| Nome nos ficheiros Word e Excel | `src/data/templates/index.ts` e `src/tools/package.ts` |
| Nome no rodapé do PDF | `scripts/pdf.ts` |
| Nome dos ficheiros PDF | `file` em `src/data/playbook.json`. Depois de os gerar, apague os antigos de `public/downloads/` |
| Cores e espaços | `src/styles/tokens.css` |
| Símbolo ao lado do nome | `src/components/Header.astro`, `Footer.astro` e `scripts/brand/previews.ts` |
| Histórico de versões | `src/data/versions.ts` |

A frase de independência indica que o sítio não é oficial. Mantenha-a, a menos que a sua organização seja a autoridade em causa.

**Depois de mudar o nome ou as cores**, volte a criar as imagens:

```sh
node scripts/brand/previews.ts
node scripts/brand/illustrations.ts
node scripts/brand/waves.ts
```

O primeiro comando cria os ícones e as imagens que aparecem ao partilhar um link. Algumas cores estão definidas no próprio desenho: as dos três ficheiros acima, as do cadeado (`scripts/brand/padlock.ts`, lento), as dos mapas (`src/tools/mindmap/`) e as da imagem do alerta (`src/tools/reportar/`). Se mudar uma cor, confirme que o texto continua legível.

Para ver todos os componentes numa só página, execute `npm run dev` e abra `/styleguide`.

## 4. Adaptar o conteúdo

Cada texto existe em português e em inglês. Nos ficheiros de dados escreve-se `t('português', 'English')`. A compilação falha se faltar uma das línguas.

| O que mudar | Onde |
|---|---|
| Interfaces dos registos | `src/data/endpoints/external.ts` e `internal.ts` |
| Tipos de interface | `src/data/groups.ts` |
| Fichas de isolamento | `src/data/cards/` |
| Níveis, tempos máximos e isolamentos que exigem duas pessoas | `src/data/levels.ts` |
| Sequência S0 a S6 | `src/data/sequence.ts` |
| Funções e matriz de responsabilidades | `src/data/roles.ts` e `src/data/vocabulary.ts` |
| Mandatos, deveres, linhas de defesa, escalonamento e segregação | `src/data/governance.ts` |
| Quem prepara e quem aprova cada documento | `src/data/signoff.ts` |
| Exemplos minuto a minuto | `src/data/examples.ts` |
| Exercícios e plano de 90 dias | `src/data/exercises.ts` |
| Mensagens para clientes | `src/data/client-messages.ts` |
| Modelos de Word | `src/data/templates/` |
| Mapas | `src/data/mindmaps.json` |
| Glossário | `src/data/glossary.ts` |
| Texto das páginas | `src/content/pt/` e `src/content/en/` |

**Acrescentar uma interface.** Copie uma entrada do registo e dê-lhe um número novo, `EXT-` ou `INT-`. Indique o tipo, o nível, o tempo alvo, de que depende e a ordem de reposição. Cada tipo de interface precisa de uma ficha de isolamento. A compilação indica o que faltar ou não for coerente, por exemplo um tempo acima do máximo do nível.

**Adaptar a governação.** Mude os títulos em `roles.ts` e conserve as chaves (`cio`, `ciso`, `owner`). A compilação pára se uma actividade não tiver uma só função que responda por ela, se faltar uma parte de um mandato, se a mesma função estiver dos dois lados de um par segregado, ou se um modelo e a tabela de notificações indicarem pessoas diferentes. Não altere os deveres legais sem ler o artigo.

**Os níveis, tempos e aprovações são propostas.** Valide-os com testes no seu ambiente antes de os adoptar.

### Se não está em Moçambique

As regras legais do projecto são só as de Moçambique. Substitua estes ficheiros em conjunto e peça a revisão da equipa jurídica:

| O que mudar | Onde |
|---|---|
| Prazos legais | `src/data/deadlines.ts` |
| Deveres e contagem dos prazos | `src/data/duties.ts` |
| Quem notificar | `src/data/notifications.ts` |
| Contactos oficiais | `src/data/channels.ts` |
| Leis e outras fontes, e onde são citadas | `src/data/sources.ts` e `src/data/citations.ts` |
| Modelos para o regulador | `src/data/templates/regulator.ts` |
| Pontos por confirmar | `src/data/open-points.ts` |
| Sítios externos permitidos nos links | `src/data/external-domains.ts` |
| Mapas de leis, entidades e incidentes | `src/data/mindmaps.json` |

Procure também o que ficou no resto do texto:

```sh
grep -rn -i -E "Moçambi|Mozambi|Banco de|CSIRT Nacional|National CSIRT" src
```

Não publique um prazo sem a fonte oficial. A compilação compara os prazos escritos nas páginas com os de `deadlines.ts`, mas não sabe se estão certos na lei.

## 5. Voltar a gerar e testar

Depois de mudar o texto, os dados, o nome ou as cores, o PDF fica desactualizado. A primeira compilação falha e avisa. É normal.

```sh
npm run build
npm run pdf
npm run build
```

Veja o resultado em `npm run preview:secure`. Confirme as duas línguas, num ecrã de 360 px e na impressão. Depois faça o commit e execute tudo:

```sh
npm run gate
```

Alguns testes confirmam textos, números de entradas ou regras de Moçambique. Se falharem por causa de uma mudança sua, actualize o teste. Não desactive os testes de segurança e de privacidade.

## 6. Publicar

Publique só depois de o `gate` passar e de as equipas responsáveis aprovarem o conteúdo.

**Na Vercel:** importe o seu repositório. O ficheiro `vercel.json` já inclui os comandos e os cabeçalhos. Confirme que o seu plano permite o uso que vai fazer. Se a Vercel recusar a publicação, veja se o autor do commit corresponde a uma conta com acesso ao projecto.

**Noutro alojamento:** publique a pasta `dist/` e copie os cabeçalhos de `vercel.json` para o formato desse serviço. O sítio também precisa de endereços sem `.html`. Sem os cabeçalhos, perde grande parte da protecção.

Depois de publicar:

- [ ] Confirme os cabeçalhos no endereço público, sobretudo a Content-Security-Policy
- [ ] Preencha um alerta de exemplo e confirme que não é feito nenhum pedido de rede
- [ ] Abra o sítio num telemóvel Android e num iPhone, com a [lista de verificação](DEVICE-CHECKLIST.md) (em inglês)
- [ ] Teste sem Internet, depois da primeira visita
- [ ] Marque uma data para rever as leis, os contactos e os testes de isolamento

## 7. Receber melhorias mais tarde

Numa cópia privada criada como na parte 2:

```sh
git fetch upstream
git merge upstream/main
```

Num fork, acrescente primeiro o projecto de origem com `git remote add upstream`. Se houver conflitos nos PDF ou em `src/data/playbook.json`, gere-os de novo como na parte 5. Reveja cada mudança legal antes de a publicar.

## Se usar um assistente de IA

O ficheiro `CLAUDE.md` tem as regras do projecto original, que os assistentes de programação podem seguir. Algumas só servem para esse projecto, como a de nunca mostrar o nome de uma instituição. Reveja-o, e também o `SPEC.md`, antes de começar. Mantenha as regras de segurança e privacidade.

## Licença e aviso

Indique a origem, a licença e o que mudou, como mostra o [README](../README.md#licença). Mantenha os textos em `public/licencas/`. Leia o [aviso](../DISCLAIMER.md) e escreva o da sua organização.
