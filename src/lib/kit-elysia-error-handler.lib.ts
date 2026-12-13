import { serializeKitError } from "http-error-kit";
import type {
  IKitElysiaErrorContext,
  IKitElysiaMiddlewareOptions,
} from "../interfaces";
import {
  fromElysiaError,
  isElysiaClientError,
  logError,
  maskedResponse,
  toResponse,
} from "../utils";

/**
 * Returns an Elysia `.onError(...)` handler for `http-error-kit`. Kit errors
 * are answered with their status, headers, content type and body (Problem
 * Details when `KitHttpErrorConfig.useProblemDetails()` is on). Errors from
 * either build of the kit (ES module or CommonJS) are recognised.
 *
 * Other errors: see `IKitElysiaMiddlewareOptions.handleUnknownErrors`. When the
 * handler returns nothing, Elysia's next error handler, or its default,
 * answers.
 *
 * @param {IKitElysiaMiddlewareOptions} [options] - Logging and unknown-error handling.
 * @returns {Function} Elysia error handler `(ctx) => Response | undefined`.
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
): (ctx: IKitElysiaErrorContext) => Response | undefined {
  const { log = false, handleUnknownErrors = false } = options ?? {};

  return (ctx: IKitElysiaErrorContext): Response | undefined => {
    logError(ctx, log);

    const kitResponse = serializeKitError(ctx.error);
    if (kitResponse) {
      return toResponse(kitResponse);
    }
    if (handleUnknownErrors) {
      return toResponse(
        serializeKitError(fromElysiaError(ctx), { handleUnknownErrors: true }),
      );
    }
    // Elysia's own 4xx answers are kept; its default for anything else would
    // send the error's message.
    return isElysiaClientError(ctx) ? undefined : maskedResponse();
  };
}
