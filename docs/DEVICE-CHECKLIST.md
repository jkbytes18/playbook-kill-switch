# Test on real phones (TST-8)

For the owner, once a preview has been approved. Use one iPhone and one Android phone, each with WhatsApp. **Use only the built-in example. Send it only to yourself or to a test group.**

Write down the phone model, system version and browser: ______

| # | Do this | Expected | iPhone | Android |
|---|---|---|---|---|
| 1 | Open "Partilhar alerta" from the home page | Privacy notice visible above the form | | |
| 2 | Tap "Ver exemplo" | Form filled in, image marked EXERCÍCIO | | |
| 3 | Tap "Partilhar imagem" | The phone's share menu opens at the first tap | | |
| 4 | Choose WhatsApp and a test chat | The image arrives, readable without zooming | | |
| 5 | Return to the browser | The form is still filled in | | |
| 6 | Tap "Copiar texto", paste in WhatsApp | Bold headings; no link or address can be tapped | | |
| 7 | Tap "Abrir o WhatsApp vazio" | WhatsApp opens with no text and no chat chosen by the site | | |
| 8 | Tap "Guardar imagem" | `alerta.png` is in Photos, Files or Downloads | | |
| 9 | Write `4111 1111 1111 1111` in "Telefone" | A warning appears and sharing is blocked | | |
| 10 | Choose TLP:RED and tap "Partilhar imagem" | The page asks for the confirmation first | | |
| 11 | Reload the page | Form empty | | |
| 12 | Fill in the example, open another page, go back | Form empty | | |
| 13 | Fill in the example, close the browser completely, open it again | Form empty | | |
| 14 | Start typing the institution's name | The phone does not suggest an earlier value from this site | | |
| 15 | Repeat steps 2 to 4 at `/en/share-alert` | Same result in English | | |

Delete the test images and messages afterwards. Offline tests are added in milestone 6.
