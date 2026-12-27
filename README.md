# Nuxt Islands v2 navigation reproduction

This standalone example uses Nuxt 5.0.0-alpha.1 and synthetic article content.
An AI coding agent prepared and tested it. Human review of the published files is unconfirmed.

## Run the production check

Use Node 22.22+ on the 22.x line or 24.15+ on the 24.x line, npm and Chrome.
Set `CHROME` to your Chrome executable if it is installed in a nonstandard location.

```sh
npm ci
npm run generate
npm test
```

The test serves the generated site on loopback. It exits with status 1 if navigation leaves the wrong text on screen or raises a page error. On Chrome 149 on Linux, the linked article case fails and the other five cases pass.

## Check manually

After generation, serve `.output/public` using a static server (for example, `python3 -m http.server 4173 --bind 127.0.0.1 --directory .output/public`). Open the home page, click **Article**, wait a second and click **About**. Compare the address bar and the page body. Repeat from Home with **Article with slot** and **Article with stable props**. The automated test also checks direct loads of all three pages.

## Compare development mode

Start `npx nuxt dev --port 3000`, then run the following in a second terminal.

```sh
DEV_URL=http://127.0.0.1:3000 npm test
```
