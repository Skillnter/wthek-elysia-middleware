# Official @wthek Extension – Elysia.js Middleware for `http-error-kit`

**Seamless Bun & Elysia.js Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware ensures that all `http-error-kit` errors are properly formatted and returned with the correct HTTP status codes in Elysia.js._

> 💡 What the HEK?! Need a hassle-free way to manage error responses for `http-error-kit` errors in Bun & Elysia.js? `@wthek/elysia-middleware` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Felysia-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/elysia-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Felysia-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/elysia-middleware)](https://bundlejs.com/?q=@wthek/elysia-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/elysia-middleware)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-elysia-middleware?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-elysia-middleware/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/116c4f4cea9b4f18a122e65ca0c446db)](https://app.codacy.com/gh/Skillnter/wthek-elysia-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/116c4f4cea9b4f18a122e65ca0c446db)](https://app.codacy.com/gh/Skillnter/wthek-elysia-middleware/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/elysia-middleware/)](https://socket.dev/npm/package/@wthek/elysia-middleware/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/elysia-middleware/badge.svg)](https://snyk.io/test/npm/@wthek/elysia-middleware)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-elysia-middleware)](https://github.com/Skillnter/wthek-elysia-middleware/issues)<!-- CI, Quality & Security -->
---
<!-- Runtimes & Compatibility -->
![Bun](https://img.shields.io/badge/Bun-000000?logo=bun&logoColor=white)
![Web Standards](https://img.shields.io/badge/Web%20Standards-Fetch%20API-0284c7)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Felysia-middleware)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-elysia-middleware/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The recommended error-handling middleware for Elysia.js on Bun.
- **Auto-sets HTTP status codes** – Sets `set.status` to match `KitHttpError` / `KitGeneralError` status codes.
- **Plug-and-Play Middleware** – Register via `KitElysiaMiddleware(app)` or `app.onError(KitElysiaErrorHandler())`.
- **Configurable Logging** – Enable `console.error` or pass a custom logger callback `(error, ctx)`.
- **`handleUnknownErrors` Option** – Optionally catch non-Kit errors and return structured `500` JSON responses.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
bun add @wthek/elysia-middleware
```

## Usage

### 1. Global Setup (`KitElysiaMiddleware`)

```typescript
import { Elysia } from "elysia";
import { KitHttpError } from "http-error-kit";
import { NOT_FOUND } from "http-response-status-code";
import { KitElysiaMiddleware } from "@wthek/elysia-middleware";

const app = new Elysia();

KitElysiaMiddleware(app, {
  log: true,
  handleUnknownErrors: true,
});

app.get("/items/:id", ({ params }) => {
  throw new KitHttpError(NOT_FOUND, "Item not found", { id: params.id });
});

app.listen(3000);
```

### 2. Standalone Handler (`KitElysiaErrorHandler`)

```typescript
import { Elysia } from "elysia";
import { KitElysiaErrorHandler } from "@wthek/elysia-middleware";

const app = new Elysia().onError(
  KitElysiaErrorHandler({
    log: (err) => console.error("Elysia error:", err),
    handleUnknownErrors: true,
  }),
);
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown, ctx: IKitElysiaErrorContext) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives `(error, ctx)`. |
| `handleUnknownErrors` | `boolean` | `false` | When `true`, non-Kit errors return a structured 500 JSON response. |

## AI Agent Integration

```markdown
### Elysia.js Error Handling Rule
- Register `KitElysiaMiddleware(app, { handleUnknownErrors: true })` from `@wthek/elysia-middleware` before defining routes.
- Throw `http-error-kit` errors directly inside Elysia route handlers.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/elysia-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
