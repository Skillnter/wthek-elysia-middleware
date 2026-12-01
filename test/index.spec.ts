import { KitHttpError, KitGeneralError } from "http-error-kit";
import { KitElysiaErrorHandler, KitElysiaMiddleware } from "../src";

describe("@wthek/elysia-middleware", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("registers onError via KitElysiaMiddleware", () => {
    const onError = jest.fn();
    const app = { onError };

    const returned = KitElysiaMiddleware(app);
    expect(returned).toBe(app);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("formats KitHttpError and sets status code", () => {
    const handler = KitElysiaErrorHandler();
    const set: { status?: number | string } = {};
    const body = handler({ error: new KitHttpError(404, "User missing"), set }) as any;

    expect(set.status).toBe(404);
    expect(body.message).toBe("User missing");
  });

  it("formats KitGeneralError and handles missing getInputs/toJSON", () => {
    const handler = KitElysiaErrorHandler();
    const set: { status?: number | string } = {};
    const body = handler({
      error: new KitGeneralError(409, "Conflict"),
      set,
    }) as any;

    expect(set.status).toBe(409);
    expect(body.message).toBe("Conflict");

    const fallbackErr = new KitGeneralError(500, "Fallback");
    (fallbackErr as any).getInputs = () => undefined;
    (fallbackErr as any).toJSON = undefined;
    const set2: { status?: number | string } = {};
    const body2 = handler({ error: fallbackErr, set: set2 }) as any;
    expect(set2.status).toBe(500);
    expect(body2).toBe(fallbackErr);
  });

  it("masks unknown errors when handleUnknownErrors is true and logs (fn & boolean)", () => {
    const logSpy = jest.fn();
    const handler = KitElysiaErrorHandler({
      log: logSpy,
      handleUnknownErrors: true,
    });
    const set: { status?: number | string } = {};
    const body = handler({ error: new Error("Sensitive crash"), set }) as any;

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(set.status).toBe(500);
    expect(body.message).not.toBe("Sensitive crash");

    const boolHandler = KitElysiaErrorHandler({ log: true });
    const set2: { status?: number | string } = {};
    const body2 = boolHandler({ error: new Error("Raw error"), set: set2 }) as any;
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
    expect(set2.status).toBe(500);
    expect(body2.message).toBe("Raw error");

    const set3: { status?: number | string } = {};
    const body3 = boolHandler({ error: "non-error", set: set3 }) as any;
    expect(set3.status).toBe(500);
    expect(body3.statusCode).toBe(500);
  });

  it("handles KitHttpError with BadRequest", () => {
    const handler = KitElysiaErrorHandler({ handleUnknownErrors: false });
    const set: { status?: number | string } = {};
    const body = handler({ error: new KitHttpError(400, "Bad payload"), set }) as any;
    expect(set.status).toBe(400);
    expect(body.message).toBe("Bad payload");
  });
});
