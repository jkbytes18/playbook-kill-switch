# Playbook Kill Switch

**Português** | [English](README.en.md)

Um sítio estático, em português e em inglês, que ajuda um CSIRT a conter rapidamente um ataque informático, com o menor isolamento possível. Foi escrito para instituições de Moçambique, sobretudo do sector financeiro, e pode ser copiado e adaptado por qualquer organização.

É um playbook de referência. Assenta num modelo de governação corporativa com um quadro de gestão do risco empresarial (ERMF), para cada instituição adaptar.

**Ver o sítio:** <https://playbook-kill-switch.vercel.app>

> [!IMPORTANT]
> Este é um recurso independente, sem garantia. Não é um sítio oficial, não é aconselhamento jurídico e não substitui a notificação obrigatória. Os sistemas, endereços e tempos dos registos são inventados. Leia o [aviso completo](DISCLAIMER.md) antes de o usar.

![Página inicial, com o título "Conter o ataque em minutos"](docs/images/home-pt.webp)

## O que é um kill switch

É uma acção previamente aprovada, testada e reversível, que isola um serviço, uma interface, uma identidade ou um segmento de rede. O playbook ajuda a preparar essas acções antes de um ataque: o que isolar, por que ordem, quem autoriza, como confirmar o isolamento e como repor o serviço.

## O que inclui

| Área | Conteúdo |
|---|---|
| Emergência | Os primeiros 15 minutos, em seis passos |
| Registos | 42 interfaces de exemplo, 26 externas e 16 internas, com pesquisa, filtros e modelo em Excel |
| Fichas de isolamento | 30 fichas, cada uma numa página A4: quando activar, passos, provas a guardar, confirmação e reposição |
| Decisão | Cinco níveis de isolamento, sequência de S0 a S6 e regras de aprovação por duas pessoas |
| Governação | Modelo corporativo com ERMF: três linhas de defesa, mandatos do CIO e do CISO, deveres do Conselho de Administração, RACI, escalonamento e segregação de funções |
| Resposta a incidentes | Quatro fases, exercícios e um plano de 90 dias |
| Notificações | Quem notificar em Moçambique, quando e como, com as fontes oficiais |
| Modelos | 13 modelos em Word e mensagens para clientes em cinco situações |
| Alerta para WhatsApp | Cria uma imagem e um texto no próprio dispositivo. Nada do que se escreve é enviado ou guardado pelo sítio |
| Mapas | Quatro mapas de segurança cibernética em 3D, 2D e lista |
| Sem Internet | Depois da primeira visita, as páginas ficam disponíveis no dispositivo. Há também um PDF completo |

## Imagens

| Registo de interfaces | Ficha de isolamento |
|---|---|
| ![Lista de interfaces com nível, sequência, criticidade e tempo alvo](docs/images/register-pt.webp) | ![Ficha para suspender as APIs de mobile banking](docs/images/card-pt.webp) |

| Quem notificar | Mapas em 3D |
|---|---|
| ![Página de notificações com a linha do tempo dos prazos](docs/images/notifications-pt.webp) | ![Mapa 3D dos tipos de segurança](docs/images/maps-pt.webp) |

![Formulário do alerta com um exemplo fictício e a imagem que ele cria](docs/images/alert-pt.webp)

| Início no telemóvel | Emergência | Alerta |
|---|---|---|
| ![Página inicial no telemóvel](docs/images/home-phone-pt.webp) | ![Primeiros 15 minutos no telemóvel](docs/images/emergency-phone-pt.webp) | ![Imagem do alerta no telemóvel](docs/images/alert-phone-pt.webp) |

## Experimentar no seu computador

Precisa de Git e do [Node.js](https://nodejs.org/) 26. Os comandos são para macOS ou Linux. No Windows, use o WSL.

```sh
git clone https://github.com/A-SUA-CONTA/playbook-kill-switch.git
cd playbook-kill-switch
npm ci --ignore-scripts
npm run dev
```

Substitua `A-SUA-CONTA` pela conta onde está a cópia e abra o endereço que aparece no terminal. O sítio não precisa de base de dados, de contas nem de palavras-passe.

Para ver o resultado final, com os cabeçalhos de segurança reais:

```sh
npm run build
npm run preview:secure
```

## Adaptar à sua organização

> [!WARNING]
> **Não coloque dados reais numa cópia pública.** Um fork de um repositório público também é público. Endereços, contactos, limiares e tempos de isolamento ajudam um atacante. Guarde-os só em documentos internos.

1. Faça um fork, ou uma cópia privada.
2. Mude o nome, o endereço e as cores.
3. Reveja os níveis, as fichas, as funções e os modelos com as suas equipas.
4. Se não está em Moçambique, substitua as leis, os prazos e os contactos oficiais.
5. Volte a gerar o PDF, execute os testes e publique.

O [guia de personalização](docs/PERSONALIZAR.md) explica cada passo e indica os ficheiros a mudar.

## Comandos

| Comando | Para que serve |
|---|---|
| `npm run dev` | Trabalhar no sítio, com actualização imediata |
| `npm run build` | Verificar os dados e criar o sítio em `dist/` |
| `npm run pdf` | Voltar a gerar os PDF. Execute `npm run build` antes e depois |
| `npm run preview:secure` | Servir `dist/` com os cabeçalhos de `vercel.json` |
| `npm run check` | Tipos, regras do código, dados, línguas e links |
| `npm test` | Testes unitários e no navegador |
| `npm run test:security` | Testes de ataque, cabeçalhos e privacidade |
| `npm run scan` | Procurar segredos, nomes proibidos e pacotes vulneráveis |
| `npm run gate` | Instalação limpa, verificações, testes e pesquisa de segredos, seguidos. Não gera os PDF. Execute-o antes de publicar |

O PDF e os testes precisam dos navegadores do Playwright: `npx playwright install chromium webkit`.

## Como está organizado

```
src/data/          Registos, fichas, prazos, fontes e contactos: a única origem dos factos
src/content/       Texto das páginas, em pt/ e en/, com os mesmos nomes de ficheiro
src/i18n/          Texto da interface
src/components/    Partes das páginas
src/styles/        Cores e aspecto
src/tools/         Alerta para WhatsApp, mapas e ficheiros de Word e Excel
scripts/           Verificações, PDF e ilustrações
tests/             Testes unitários, de navegador e de segurança
docs/              Investigação, modelo de ameaças, relatório de segurança e guias
vercel.json        Cabeçalhos de segurança
```

É feito com [Astro](https://astro.build/), TypeScript e CSS simples. Os mapas usam [Three.js](https://threejs.org/).

## Segurança e privacidade

- Só ficheiros estáticos: sem servidor próprio, contas, cookies, estatísticas de visitas ou pedidos a terceiros.
- Uma Content-Security-Policy restrita em todas as páginas. A página do alerta não pode fazer pedidos de rede.
- O único armazenamento no navegador é a cópia do sítio para uso sem Internet.
- Tal como em qualquer sítio, o serviço de alojamento vê o endereço IP de quem o visita.

Mais pormenores no [modelo de ameaças](docs/THREAT-MODEL.md) e no [relatório de segurança](docs/SECURITY-REPORT.md), ambos em inglês. O relatório indica também o que não foi testado.

**Encontrou um erro?** Abra uma issue neste repositório. Não inclua dados de um incidente real, contactos internos, nem pormenores que permitam explorar uma falha.

## Licença

O texto e o código têm a licença [Creative Commons Atribuição 4.0](LICENSE) (CC BY 4.0). Pode copiar, adaptar e usar para fins comerciais, desde que indique a origem, a licença e o que mudou. Por exemplo:

> Baseado em "Playbook Kill Switch", <https://playbook-kill-switch.vercel.app>, CC BY 4.0. Adaptado por [a sua organização].

Os tipos de letra, os ícones e o Three.js têm [licenças próprias](public/licencas/), que deve manter. Os pacotes usados para compilar o sítio também têm as suas.

## Aviso

Leia o [aviso completo](DISCLAIMER.md). As equipas jurídica, de conformidade e técnica da sua organização devem validar o conteúdo antes de o adoptar. Quem publica uma cópia é responsável por ela.
