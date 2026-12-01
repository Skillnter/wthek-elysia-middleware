import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import type {
  IKitElysiaErrorContext,
  IKitElysiaAppLike,
  IKitElysiaMiddlewareOptions,
} from "../interfaces";

/**
 * Returns an Elysia `.onError(...)` handler function for `http-error-kit`.
 *
 * @param {IKitElysiaMiddlewareOptions} [options] Optional middleware configuration.
 * @returns {Function} Elysia-compatible error handler function.
 *
 * @example
 * ```typescript
 * import { Elysia } from "elysia";
 * import { KitElysiaErrorHandler } from "@wthek/elysia-middleware";
 *
 * const app = new Elysia().onError(
 *   KitElysiaErrorHandler({ log: true, handleUnknownErrors: true }),
 * );
 * ```
 */
export function KitElysiaErrorHandler(
  options?: IKitElysiaMiddlewareOptions,
): (ctx: IKitElysiaErrorContext) => unknown {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (ctx: IKitElysiaErrorContext) => {
    const { error, set } = ctx;

    if (log) {
      if (typeof log === "function") {
        log(error, ctx);
      } else {
        console.error(error);
      }
    }

    if (isKitHttpError(error) || isKitGeneralError(error)) {
      const statusCode =
        (error.getInputs()?.statusCode as number | undefined) ??
        INTERNAL_SERVER_ERROR;
      set.status = statusCode;
      return typeof error.toJSON === "function" ? error.toJSON() : error;
    }

    if (handleUnknownErrors) {
      set.status = INTERNAL_SERVER_ERROR;
      return {
        message: getStatusDescription(INTERNAL_SERVER_ERROR),
        statusCode: INTERNAL_SERVER_ERROR,
      };
    }

    set.status = INTERNAL_SERVER_ERROR;
    return {
      message:
        error instanceof Error
          ? error.message
          : getStatusDescription(INTERNAL_SERVER_ERROR),
      statusCode: INTERNAL_SERVER_ERROR,
    };
  };
}

/**
 * Registers `KitElysiaErrorHandler` on the given Elysia application instance.
 *
 * @param {IKitElysiaAppLike} app The Elysia application instance.
 * @param {IKitElysiaMiddlewareOptions} [options] Optional middleware configuration.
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

