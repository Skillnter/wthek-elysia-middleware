import type {
  IKitElysiaAppLike,
  IKitElysiaMiddlewareOptions,
} from "../interfaces";
import { KitElysiaErrorHandler } from "./kit-elysia-error-handler.lib";

/**
 * Registers `KitElysiaErrorHandler` on the given Elysia application instance.
 *
 * @param {IKitElysiaAppLike} app - The Elysia application instance.
 * @param {IKitElysiaMiddlewareOptions} [options] - Logging and unknown-error handling.
 * @returns {IKitElysiaAppLike} The Elysia app instance for chaining.
 *
 * @example
 * ```typescript
 * import { Elysia } from "elysia";
 * import { KitElysiaMiddleware } from "@wthek/elysia-middleware";
 *
 * const app = new Elysia();
 * KitElysiaMiddleware(app, { log: true, handleUnknownErrors: true });
 * ```
 */
export function KitElysiaMiddleware<TApp extends IKitElysiaAppLike>(
  app: TApp,
  options?: IKitElysiaMiddlewareOptions,
): TApp {
  app.onError(KitElysiaErrorHandler(options));
  return app;
}
