import { NotFoundError, serializeKitError } from "http-error-kit";
import type { IKitElysiaErrorContext } from "../interfaces";
import { pathOf, toResponse } from "../utils";

/**
 * Returns an Elysia `.onError(...)` handler that answers only unknown routes
 * (`code` `"NOT_FOUND"`) with a kit `NotFoundError`, so they get the same
 * format as every other error (Problem Details when it's on, with the path as
 * `instance`) instead of Elysia's "NOT_FOUND" text. It returns nothing for
 * other errors.
 *
 * Needed only without `handleUnknownErrors`, which answers unknown routes the
 * same way.
 *
 * @returns {Function} Elysia error handler `(ctx) => Response | undefined`.
 *
 * @example
 * ```typescript
 * const app = new Elysia()
 *   .onError(KitElysiaNotFoundHandler())
 *   .onError(KitElysiaErrorHandler());
 * ```
 */
export function KitElysiaNotFoundHandler(): (
  ctx: IKitElysiaErrorContext,
) => Response | undefined {
  return (ctx: IKitElysiaErrorContext): Response | undefined =>
    ctx.code === "NOT_FOUND"
      ? toResponse(
          serializeKitError(
            new NotFoundError(undefined, undefined, pathOf(ctx)),
            {
              handleUnknownErrors: true,
            },
          ),
        )
      : undefined;
}
