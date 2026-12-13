/**
 * Minimal structural Elysia error context interface.
 * Compatible with Elysia's `onError` callback without requiring `elysia` at build time.
 *
 * @example
 * ```typescript
 * import type { IKitElysiaErrorContext } from "@wthek/elysia-middleware";
 *
 * const logCtx = (ctx: IKitElysiaErrorContext) => console.error(ctx.error);
 * ```
 */
export interface IKitElysiaErrorContext {
  /** Thrown error instance or value. */
  error: unknown;
  /**
   * Elysia's error code: `"NOT_FOUND"`, `"VALIDATION"`, `"PARSE"`,
   * `"INVALID_COOKIE_SIGNATURE"`, `"INTERNAL_SERVER_ERROR"`, `"UNKNOWN"`, or
   * the code of a custom error registered with `.error()`.
   */
  code?: unknown;
  /** Mutable Elysia response metadata object. */
  set: {
    /** HTTP status code or status phrase. */
    status?: number | string;
    /** Response headers map. */
    headers?: Record<string, string | number | undefined>;
  };
  /** Optional incoming Web Standard `Request`. */
  request?: Request;
  /** The request path, without the query string. */
  path?: string;
}

/**
 * Minimal structural Elysia application interface.
 */
export interface IKitElysiaAppLike {
  /** Registers a global error handler on the Elysia instance. */
  // eslint-disable-next-line no-unused-vars
  onError: (handler: (ctx: any) => unknown) => unknown;
}

/**
 * Configuration options for `KitElysiaMiddleware` and `KitElysiaErrorHandler`.
 *
 * @example
 * ```typescript
 * import type { IKitElysiaMiddlewareOptions } from "@wthek/elysia-middleware";
 *
 * const options: IKitElysiaMiddlewareOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitElysiaMiddlewareOptions {
  /**
   * Logs every error the handler sees. `true` logs with `console.error`; a
   * function receives the error and the context.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, ctx: IKitElysiaErrorContext) => void);

  /**
   * Answers errors that aren't `http-error-kit` errors in the kit's format too.
   * Elysia's own errors keep their status (unknown routes 404 with the path as
   * `instance`, validation 422 with its issues, parse errors 400); anything
   * else becomes a 500 that reveals nothing.
   *
   * When `false`, Elysia's own errors get Elysia's response, and anything else
   * the text "Internal Server Error" with 500 (Elysia's default would send the
   * error's message).
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}
