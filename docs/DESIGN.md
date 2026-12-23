# Design direction

Version 0.1, 23 December 2026. Direction approved by the owner on 23 December 2026, with a green-black base. Nothing is built.

## 1. Reference site: csirt.gov.mz

Viewed on 23 December 2026 as an ordinary visitor: home page only, at 1280 px and 500 px wide. The 360 px view was **not** captured: the browser used cannot make a window that narrow. Values come from its public stylesheet.

| Element | Observed |
|---|---|
| Theme | Dark by default, with a light version. Background `#0b1410`, surface `#121e18`, text `#e9efea` |
| Accents | Green `#45c283`, red `#f0685f` / `#b3261e`, yellow `#f5c518` for highlighted words |
| Top edge | Thin stripe in green, yellow, black and red |
| Type | System font; headings heavy and tight; small labels in capitals, in a monospaced font |
| Header | Wordmark left, short menu, theme button, red "Reportar incidente" button always visible. On a phone the button becomes an icon beside the menu |
| Hero | Status line, large heading, short text, two buttons, and an "Está a acontecer agora?" box with phone and email |
| Cards | 1 px border, 10 px corners, no heavy shadow; grouped in one frame with dividing lines |
| Severity | Label with an icon shape as well as a colour |
| Width | 1180 px |
| Footer | Four columns, then one line of copyright |

**What works and we keep as principles:** urgent action always visible; plain sentences; one box for people in trouble; severity shown by shape and word, not only colour; thin borders instead of decoration.

## 2. How we differ

The base is green-black, as in DES-2. The accent, wordmark, theme behaviour and lack of national colours keep the two sites distinct (DES-3).

| | Reference | This site |
|---|---|---|
| Base colour | Green-black `#0b1410` | Green-black, own values |
| Accent | Green | Blue |
| Urgent colour | Red | Burnt orange-red |
| National colours or stripe | Yes | **None** |
| Default theme | Dark | Follows the device; light and dark are equal |
| Wordmark | "CSIRT.GOV" with a padlock | "Kill Switch" with a broken line |
| Photos | Yes | None |
| Small labels | Capitals, monospaced | Sentence case, same font |
| Footer | Government body | NEU-3 independence notice, always in full |

## 3. Identity

- **Name shown:** "Playbook Kill Switch", with the full title below it on the home page.
- **Wordmark:** plain text and one mark: a horizontal line with a gap and an open contact, like a switch in a circuit diagram. No shield, padlock, hood, globe or emblem.
- **The gap is the one visual idea.** It also marks where each cut happens in diagrams and separates sections of a card. It is not animated.

## 4. Colour

All text pairs below meet WCAG 2.2 AA (4.5:1). Control borders and focus rings meet 3:1. Ratios were calculated by script, and the lower of the page and surface results is shown.

| Token | Light | Ratio | Dark | Ratio |
|---|---|---|---|---|
| `paper` | `#F5F8F6` | | `#0C1613` | |
| `surface` | `#FFFFFF` | | `#14211C` | |
| `ink` | `#12201A` | 15.7 | `#E9F0EC` | 14.4 |
| `ink-soft` | `#38493F` | 9.0 | `#C2CFC8` | 10.3 |
| `muted` | `#54655C` | 5.8 | `#97A79F` | 6.6 |
| `line-strong` (controls) | `#728378` | 3.8 | `#6C7F76` | 3.9 |
| `accent` (links, focus) | `#1F4FA3` | 7.3 | `#8DB4F5` | 7.9 |
| `alarm` (emergency button) | `#A8321A`, white text | 6.7 | `#F08A6B`, dark text | 7.5 |

Severity, text on its own background:

| Level | Light | Ratio | Dark | Ratio | Shape |
|---|---|---|---|---|---|
| Crítico | `#9B1C1C` on `#FBE9E7` | 7.0 | `#FF9C93` on `#3B1A1C` | 7.7 | Diamond |
| Alto | `#8F4300` on `#FDEEDD` | 6.2 | `#F7B06B` on `#38240F` | 8.0 | Triangle |
| Médio | `#6B5200` on `#FAF1CF` | 6.6 | `#E8CC62` on `#302A10` | 9.0 | Circle |
| Baixo | `#1F5F73` on `#E1F0F4` | 6.1 | `#84CBE0` on `#12303A` | 7.7 | Open circle |

- `alarm` is reserved for "Estou sob ataque" and for warnings. It is never decorative.
- **Kill switch levels N1 to N5 do not use severity colours**, because a high level is not the same as a severe incident. They show the number and a five-step bar with one to five filled steps.
- The alert image keeps the TLP 2.0 label colours defined by FIRST.

## 5. Type and space

- System fonts only, so nothing is downloaded: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Monospaced only for identifiers such as EXT-001.
- Body 17 px on phones, 18 px on desktop, line height 1.6, lines up to about 68 characters.
- Emergency page: steps at 22 px or more, one action per step.
- Sizes: 14, 17, 20, 24, 30, 38. Weights: 400 and 650 or 700.
- Spacing: 4, 8, 12, 16, 24, 32, 48, 72. Corners: 6 px controls, 8 px cards.
- Touch targets at least 48 px on the emergency page and 44 px elsewhere.

## 6. Components

Header with emergency button; language switch; breadcrumb; page summary; "Nesta página"; numbered steps; checklist; shutdown card; level badge; severity label; "Recomendação" and "Dever legal" labels; `[A CONFIRMAR]` label; "Exemplo fictício" banner; register table and its phone version; filters; copy-text box; share bar; offline notice; search; previous and next links; version and review date; footer notice.

"Dever legal" and "Recomendação" need clearly different labels, because the research shows that most of the kill switch model is recommendation.

**Icons:** own set, drawn as line icons on a 24 px grid with 1.75 px strokes, always beside a word.

**Diagrams:** SVG styled by classes only, because `style` attributes are not allowed. Each has a title, a description and a text version.

## 7. Wireframes at 360 px

### Home

```
+--------------------------------+
| --/ -- Playbook     PT|EN  [=] |
| [ ! Estou sob ataque         ] |
+--------------------------------+
| Cortar o ataque em minutos     |
| Two-line summary               |
| [Encontrar uma ficha de corte] |
| [Preparar a Instituicao]       |
|--------------------------------|
| Encontrar a ficha              |
|  Internet e canais digitais  > |
|  Clientes: ATM, POS, USSD    > |
|  Parceiros e pagamentos      > |
|  Sistemas internos           > |
|--------------------------------|
| Preparacao | Deteccao          |
| Contencao  | Pos-incidente     |
|--------------------------------|
| Versao, data de revisao        |
| Independence notice (NEU-3)    |
+--------------------------------+
```

Three taps to a card: home, group, card.

### Emergency

```
+--------------------------------+
| < Inicio        Emergencia     |
| Primeiros 15 minutos           |
|--------------------------------|
| 1  Anote a hora de inicio      |
|    Os prazos contam daqui      |
| 2  Use um canal alternativo    |
| 3  Veja o que esta afectado    |
|    [Abrir fichas de corte]     |
| 4  Corte o minimo necessario   |
| 5  Confirme que esta cortado   |
| 6  Pagamentos parados ha mais  |
|    de 10 min? Reporte ate aos  |
|    15 min                      |
|--------------------------------|
| [ Fichas ]     [ Notificar ]   |  <- fixed, within thumb reach
+--------------------------------+
```

Steps 1 and 6 come from the research and are new.

### Shutdown card

```
+--------------------------------+
| Exemplo ficticio               |
| APIs de mobile banking         |
| N2 [##---]   S2   Alvo: 5 min  |
| Quem autoriza / Quem executa   |
|--------------------------------|
| Accionar quando                |
| Preservar primeiro             |
| Passos 1..n                    |
| Se falhar: metodo alternativo  |
| Confirmar que esta desligado   |
| Transaccoes em curso           |
| Impacto nos clientes           |
| Reporte obrigatorio accionado  |  <- new: links to notification
| Condicoes para restaurar       |
| [Copiar][Partilhar][Imprimir]  |
+--------------------------------+
```

### Share an alert

```
+--------------------------------+
| Partilhar alerta no WhatsApp   |
| +----------------------------+ |
| | Este sitio nao guarda nem  | |  <- always visible
| | recebe a informacao...     | |
| +----------------------------+ |
| Canais oficiais > Notificacoes |
| Gravidade  (o)Verm ( )Am ( )Vd |
| Instituicao ...  Data e hora   |
| TLP, tipo, afectado, estado    |
| Interface, nivel, activacao    |
| IOCs, agir ja, contacto        |
| Preview of the image           |
|--------------------------------|
| Nada e guardado neste sitio    |
| [Copiar texto][Partilhar]      |
+--------------------------------+
```

Wireframe text has no accents only because it is a sketch.

## 8. Mind maps

The only page with glow, stars and camera flight (MAP-14). The map area is always dark; the page around it follows the reader's mode. Colour shows the level; status always has an icon and a word, and a dashed ring when not settled. The drawing, shaders and layout are our own. Labels are SVG over the scene, so they stay sharp. Wide screens get a wide layout and phones a tall one.

## 9. Decisions

1. Green-black base: chosen by the owner.
2. Theme follows the device, and the wordmark is a line with an open gap: proposed, and no objection raised.
