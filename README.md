# Rulo

Landing y marca de Rulo, un taller de bicicletas **ficticio** en Chacarita. La página busca que la persona reserve por WhatsApp la puesta a punto de su bici y sepa que se la pasan a buscar por la casa.

Publicada en https://nahuelmosse.github.io/rulo/.

Es HTML, CSS y JavaScript sin build, en `site/`. Todas las rutas son relativas, así que funciona bajo el subpath de GitHub Pages. Se diseña desde 360 px y cada sección entra en una pantalla de escritorio, salvo la calle, que se recorre con el scroll.

## Qué es de ejemplo

- El taller no existe. No hay dirección, teléfono ni precios inventados: la zona y la hora se arreglan por chat.
- Los botones de WhatsApp abren la aplicación con el mensaje escrito y sin destinatario. El número, el horario y los feriados van en `site/js/config.js`.
- Las fotos están generadas con IA: no son un taller, un perro ni clientes reales.

Las tipografías son Chango y Chivo, con licencia SIL Open Font License (`site/assets/fonts/*-OFL.txt`).

## Tests

```sh
npm install
npx playwright install chromium
npx playwright test
```

Levantan la página con `apps/e2e/serve.mjs`, en la raíz y bajo `/rulo/`. Con `APP_URL` corren contra otra dirección.
