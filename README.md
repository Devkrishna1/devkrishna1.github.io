# Dev Krishna · Engineering portfolio

[Visit the site](https://devkrishna1.github.io/) · [Try the demos](https://devkrishna1.github.io/#work)

Two interactive examples use a fictional record shop. Both run locally in the browser with no server calls or persistent data.

- **Order processing:** replay orders, correct a rejected quantity and check the available stock. Successful order IDs are remembered until reset. This is an in-memory example, not a concurrent inventory service.
- **Release planning:** select changed files to see direct and shared dependencies. The example uses a fixed dependency map and does not execute a deployment.

The demo code is in [js/lab.js](js/lab.js). Run `node scripts/build.mjs` to build the static site in `dist/`. The contact service is configured separately.
