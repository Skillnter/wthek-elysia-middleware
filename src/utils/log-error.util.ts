import type {
  IKitElysiaErrorContext,
  IKitElysiaMiddlewareOptions,
} from "../interfaces";

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {IKitElysiaErrorContext} ctx - The Elysia error context.
 * @param {IKitElysiaMiddlewareOptions["log"]} log - The `log` option.
 * @returns {void} Does not return a value.
 */
export const logError = (
  ctx: IKitElysiaErrorContext,
  log: IKitElysiaMiddlewareOptions["log"],
): void => {
  if (typeof log === "function") {
    log(ctx.error, ctx);
  } else if (log) {
    console.error(ctx.error);
  }
};
