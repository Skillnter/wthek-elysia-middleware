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
  /** Mutable Elysia response metadata object. */
  set: {
    /** HTTP status code or status phrase. */
    status?: number | string;
    /** Response headers map. */
    headers?: Record<string, string | number | undefined>;
  };
  /** Optional incoming Web Standard `Request`. */
  request?: Request;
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
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, ctx: IKitElysiaErrorContext) => void);

  /**
   * If `true`, catches non-Kit errors and returns a structured 500 JSON response.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}

