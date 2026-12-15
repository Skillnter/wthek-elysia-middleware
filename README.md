# Official @wthek Extension – Elysia.js Middleware for `http-error-kit`

**Seamless Bun & Elysia.js Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this middleware sends every `http-error-kit` error in Elysia.js with its status code, headers and body, as JSON or RFC 9457 Problem Details._

> 💡 What the HEK?! Need a hassle-free way to manage error responses for `http-error-kit` errors in Bun & Elysia.js? `@wthek/elysia-middleware` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Felysia-middleware?color=brightgreen)](https://www.npmjs.com/package/@wthek/elysia-middleware)
![npm](https://img.shields.io/npm/dy/%40wthek%2Felysia-middleware)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/elysia-middleware)](https://bundlejs.com/?q=@wthek/elysia-middleware)
[![Dependencies](https://img.shields.io/badge/dependencies-1-brightgreen.svg)](https://www.npmjs.com/package/@wthek/elysia-middleware)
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

- **Official `http-error-kit` Extension** – The recommended error-handling middleware for Elysia.js on Bun and Node.js.
- **Status, headers and body** – Sends the error's status code, its headers (`WWW-Authenticate`, `Allow`, `Retry-After`) and its body. Headers set on the context (`set.headers`) are kept.
- **Problem Details** – With `KitHttpErrorConfig.useProblemDetails()`, responses are RFC 9457 Problem Details sent as `application/problem+json`.
- **Elysia's own answers kept** – Unknown routes, validation and parse errors keep Elysia's status codes; with `handleUnknownErrors` they are answered in the kit's format.
- **Nothing leaks** – Unknown errors become a 500 with only the status phrase, with or without `handleUnknownErrors`. Elysia's default would send the error's message.
- **Unknown routes** – A kit 404 with the path as `instance`, with `handleUnknownErrors` or `KitElysiaNotFoundHandler()`.
- **Configurable Logging** – `console.error` or a custom logger callback `(error, ctx)`.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
bun add @wthek/elysia-middleware http-error-kit
```

> **Peer dependencies:** `elysia` 1.x, and `http-error-kit` 2.x installed next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.

## Usage

Register the error handler when you create the app.

### 1. Global Setup (`KitElysiaMiddleware`)

```typescript
import { Elysia } from "elysia";
import { NotFoundError } from "http-error-kit";
import { KitElysiaMiddleware } from "@wthek/elysia-middleware";

const app = new Elysia();

KitElysiaMiddleware(app, {
  log: true,
  handleUnknownErrors: true,
});

app.get("/items/:id", ({ params }) => {
  throw new NotFoundError("Item not found", { id: params.id });
});

app.listen(3000);
```

### 2. Standalone Handler (`KitElysiaErrorHandler`)

```typescript
import { Elysia } from "elysia";
import {
  KitElysiaErrorHandler,
  KitElysiaNotFoundHandler,
} from "@wthek/elysia-middleware";

const app = new Elysia()
  // Optional: kit 404s for unknown routes without handleUnknownErrors
  .onError(KitElysiaNotFoundHandler())
  .onError(
    KitElysiaErrorHandler({
      log: (err) => console.error("Elysia error:", err),
    }),
  );
```

When a handler returns nothing, Elysia moves on to the next error handler, and then to its own default.

## Options

| Option                | Type                                                                 | Default | Description                                                                                                                                                                                                                                                                                        |
| :-------------------- | :------------------------------------------------------------------- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown, ctx: IKitElysiaErrorContext) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives `(error, ctx)`.                                                                                                                                                                                                                   |
| `handleUnknownErrors` | `boolean`                                                            | `false` | When `true`, errors that aren't kit errors are answered in the kit's format: Elysia's own errors keep their status, anything else becomes a 500 with only the status phrase. When `false`, Elysia's own errors get Elysia's response, and anything else the text "Internal Server Error" with 500. |

## Responses

Kit errors are sent as `serializeKitError()` from `http-error-kit` returns them:

- **Status:** the error's status code.
- **Headers:** headers set on the error with `setHeader()` or `setHeaders()`, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
- **Content type:** `application/problem+json` for Problem Details, otherwise `application/json`.
- **Body:** the error's JSON body.

```typescript
// Default
throw new NotFoundError("User not found");
// 404, application/json
// { "statusCode": 404, "message": "User not found" }

// With KitHttpErrorConfig.useProblemDetails()
throw new NotFoundError("User not found", { userId: "42" });
// 404, application/problem+json
// { "type": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
//   "title": "Not Found", "status": 404, "detail": "User not found", "userId": "42" }
```

**Errors that aren't kit errors**

| Error                                     | `handleUnknownErrors: true`                                                   | `handleUnknownErrors: false`       |
| ----------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------- |
| Unknown route (`NOT_FOUND`)               | Kit format, 404 "Not Found", the path as `instance`                           | Elysia's response: 404 "NOT_FOUND" |
| Validation error (`VALIDATION`)           | Kit format, 422, issues in `details.issues` (Problem Details `invalidParams`) | Elysia's response                  |
| Parse error, invalid cookie signature     | Kit format, 400                                                               | Elysia's response                  |
| Other `Error` with a 4xx `status`         | Kit format, status kept, message replaced by the status phrase                | Elysia's response                  |
| Anything else (`Error`, strings, objects) | Kit format, 500, "Internal Server Error"                                      | 500, text "Internal Server Error"  |

Each validation issue has the `path` (`body/name`) and the `message`; the value that failed and the schema are never sent.

## Migrating from 1.x

- **Elysia 1.x:** the peer range is now `^1.0.0` (1.x: `>=1.0.0`). Elysia 2 is added once it is tested.
- **Elysia's own errors keep their status.** 1.x answered unknown routes, validation and parse errors with 500 (with Elysia's message, or the kit's 500 with `handleUnknownErrors`).
- **Unknown errors without `handleUnknownErrors`:** the response is the text "Internal Server Error". 1.x sent the error's message as `{ message, statusCode: 500 }`.
- **Headers:** headers set on an error with `setHeader()` are now sent (1.x dropped them), as a `Response` that keeps headers set on the context.
- **Content type:** Problem Details responses are sent as `application/problem+json` (1.x: `application/json`).
- **New:** `KitElysiaNotFoundHandler()` for unknown routes.
- **Context type:** `IKitElysiaErrorContext` now has Elysia's `code` and `path`.
- Requires `http-error-kit` 2.x.

## AI Agent Integration

```markdown
### Elysia.js Error Handling Rule

- Register `KitElysiaMiddleware(app, { handleUnknownErrors: true })` from `@wthek/elysia-middleware` before defining routes.
- Without `handleUnknownErrors`, add `app.onError(KitElysiaNotFoundHandler())` for kit-format 404s.
- Throw `http-error-kit` errors directly inside Elysia route handlers; set extra response headers with `.setHeader(name, value)`.
```

## Explore More WTHek Extensions

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/elysia-middleware` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/elysia-middleware). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/elysia-middleware` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
