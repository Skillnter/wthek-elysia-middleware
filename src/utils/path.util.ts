import type { IKitElysiaErrorContext } from "../interfaces";

/**
 * The request path without the query string: Elysia's `path`, or the path of
 * the request URL.
 *
 * @param {IKitElysiaErrorContext} ctx - The Elysia error context.
 * @returns {string | undefined} The path, if known.
 */
export const pathOf = (ctx: IKitElysiaErrorContext): string | undefined => {
  if (typeof ctx.path === "string") {
    return ctx.path;
  }
  return ctx.request ? new URL(ctx.request.url).pathname : undefined;
};
