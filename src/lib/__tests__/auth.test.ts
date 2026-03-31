import { test, expect, vi, beforeEach, afterEach } from "vitest";

// Mock server-only to allow testing in client environment
vi.mock("server-only", () => ({}));

// Mock the jose library
vi.mock("jose", () => ({
  SignJWT: vi.fn(),
  jwtVerify: vi.fn(),
}));

// Mock Next.js cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

import { createSession, SessionPayload } from "../auth";
import { SignJWT } from "jose";
import { cookies } from "next/headers";

const mockSignJWT = vi.mocked(SignJWT);
const mockCookies = vi.mocked(cookies);

// Mock the environment variable
const originalEnv = process.env.NODE_ENV;

let mockJWTInstance: {
  setProtectedHeader: ReturnType<typeof vi.fn>;
  setExpirationTime: ReturnType<typeof vi.fn>;
  setIssuedAt: ReturnType<typeof vi.fn>;
  sign: ReturnType<typeof vi.fn>;
};

let mockCookieStore: {
  set: ReturnType<typeof vi.fn>;
  get: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  vi.clearAllMocks();

  // Set up JWT mock
  mockJWTInstance = {
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    setIssuedAt: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock-jwt-token"),
  };

  mockSignJWT.mockImplementation(() => mockJWTInstance as any);

  // Set up cookies mock
  mockCookieStore = {
    set: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  };

  mockCookies.mockResolvedValue(mockCookieStore as any);
});

afterEach(() => {
  process.env.NODE_ENV = originalEnv;
});

test("createSession generates JWT token with correct payload", async () => {
  const userId = "user-123";
  const email = "test@example.com";

  await createSession(userId, email);

  // Check that SignJWT was called with the correct payload
  expect(mockSignJWT).toHaveBeenCalledWith(
    expect.objectContaining({
      userId,
      email,
      expiresAt: expect.any(Date),
    })
  );

  // Check that JWT methods were called with correct parameters
  expect(mockJWTInstance.setProtectedHeader).toHaveBeenCalledWith({ alg: "HS256" });
  expect(mockJWTInstance.setExpirationTime).toHaveBeenCalledWith("7d");
  expect(mockJWTInstance.setIssuedAt).toHaveBeenCalled();
  expect(mockJWTInstance.sign).toHaveBeenCalled();
});

test("createSession sets expiration time to 7 days from now", async () => {
  const userId = "user-123";
  const email = "test@example.com";
  const beforeCall = Date.now();

  await createSession(userId, email);

  const sessionPayload = mockSignJWT.mock.calls[0][0] as SessionPayload;
  const expirationTime = sessionPayload.expiresAt.getTime();
  const afterCall = Date.now();

  // Should expire in approximately 7 days (allow for small timing differences)
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  expect(expirationTime).toBeGreaterThanOrEqual(beforeCall + sevenDaysMs - 1000);
  expect(expirationTime).toBeLessThanOrEqual(afterCall + sevenDaysMs + 1000);
});

test("createSession sets cookie with development configuration", async () => {
  process.env.NODE_ENV = "development";
  const userId = "user-456";
  const email = "dev@example.com";

  await createSession(userId, email);

  expect(mockCookies).toHaveBeenCalled();
  expect(mockCookieStore.set).toHaveBeenCalledWith(
    "auth-token",
    "mock-jwt-token",
    expect.objectContaining({
      httpOnly: true,
      secure: false, // Should be false in development
      sameSite: "lax",
      expires: expect.any(Date),
      path: "/",
    })
  );
});

test("createSession sets cookie with production configuration", async () => {
  process.env.NODE_ENV = "production";
  const userId = "user-789";
  const email = "prod@example.com";

  await createSession(userId, email);

  expect(mockCookies).toHaveBeenCalled();
  expect(mockCookieStore.set).toHaveBeenCalledWith(
    "auth-token",
    "mock-jwt-token",
    expect.objectContaining({
      httpOnly: true,
      secure: true, // Should be true in production
      sameSite: "lax",
      expires: expect.any(Date),
      path: "/",
    })
  );
});

test("createSession uses correct cookie name", async () => {
  const userId = "user-abc";
  const email = "cookie@example.com";

  await createSession(userId, email);

  expect(mockCookieStore.set).toHaveBeenCalledWith(
    "auth-token", // Should use the constant COOKIE_NAME
    "mock-jwt-token",
    expect.any(Object)
  );
});

test("createSession passes JWT secret to sign method", async () => {
  const userId = "user-secret";
  const email = "secret@example.com";

  await createSession(userId, email);

  // Verify that sign was called with the JWT_SECRET as bytes
  expect(mockJWTInstance.sign).toHaveBeenCalledTimes(1);
  const signCallArgs = mockJWTInstance.sign.mock.calls[0];

  // Check that the argument is a Uint8Array-like object with expected properties
  const secretBytes = signCallArgs[0];
  expect(secretBytes).toHaveProperty("length");
  expect(secretBytes).toHaveProperty("byteLength");
  expect(typeof secretBytes.length).toBe("number");

  // Verify it contains the development secret key bytes by decoding
  const secretString = new TextDecoder().decode(secretBytes);
  expect(secretString).toBe("development-secret-key");
});

test("createSession handles different userId and email combinations", async () => {
  const testCases = [
    { userId: "short", email: "a@b.co" },
    { userId: "very-long-user-id-with-hyphens", email: "very.long.email.address@subdomain.example.com" },
    { userId: "user_with_underscores", email: "email+tag@example.org" },
    { userId: "123456789", email: "numbers123@test.net" },
  ];

  for (const { userId, email } of testCases) {
    vi.clearAllMocks();

    // Reset mocks for this iteration
    mockSignJWT.mockImplementation(() => mockJWTInstance as any);
    mockCookies.mockResolvedValue(mockCookieStore as any);

    await createSession(userId, email);

    expect(mockSignJWT).toHaveBeenCalledWith(
      expect.objectContaining({
        userId,
        email,
        expiresAt: expect.any(Date),
      })
    );
  }
});

test("createSession cookie expiration matches JWT payload expiration", async () => {
  const userId = "user-sync";
  const email = "sync@example.com";

  await createSession(userId, email);

  const sessionPayload = mockSignJWT.mock.calls[0][0] as SessionPayload;
  const cookieOptions = mockCookieStore.set.mock.calls[0][2];

  expect(cookieOptions.expires).toEqual(sessionPayload.expiresAt);
});

test("createSession awaits cookies() before setting cookie", async () => {
  const userId = "user-async";
  const email = "async@example.com";

  // Make cookies() take some time to resolve
  let resolveCookies: any;
  const cookiesPromise = new Promise((resolve) => {
    resolveCookies = resolve;
  });
  mockCookies.mockReturnValueOnce(cookiesPromise as any);

  const sessionPromise = createSession(userId, email);

  // Cookie should not be set yet
  expect(mockCookieStore.set).not.toHaveBeenCalled();

  // Resolve the cookies promise
  resolveCookies(mockCookieStore);
  await sessionPromise;

  // Now cookie should be set
  expect(mockCookieStore.set).toHaveBeenCalled();
});

test("createSession handles JWT signing errors", async () => {
  const userId = "user-error";
  const email = "error@example.com";
  const jwtError = new Error("JWT signing failed");

  mockJWTInstance.sign.mockRejectedValueOnce(jwtError);

  await expect(createSession(userId, email)).rejects.toThrow("JWT signing failed");

  // Cookie should not be set if JWT signing fails
  expect(mockCookieStore.set).not.toHaveBeenCalled();
});

test("createSession handles cookies() rejection", async () => {
  const userId = "user-cookie-error";
  const email = "cookie-error@example.com";
  const cookieError = new Error("Cookies unavailable");

  mockCookies.mockRejectedValueOnce(cookieError);

  await expect(createSession(userId, email)).rejects.toThrow("Cookies unavailable");
});

test("createSession session payload includes all required fields", async () => {
  const userId = "user-fields";
  const email = "fields@example.com";

  await createSession(userId, email);

  const sessionPayload = mockSignJWT.mock.calls[0][0] as SessionPayload;

  expect(sessionPayload).toHaveProperty("userId", userId);
  expect(sessionPayload).toHaveProperty("email", email);
  expect(sessionPayload).toHaveProperty("expiresAt");
  expect(sessionPayload.expiresAt).toBeInstanceOf(Date);

  // Should not have any extra properties
  expect(Object.keys(sessionPayload)).toEqual(["userId", "email", "expiresAt"]);
});

test("createSession cookie configuration includes all required options", async () => {
  const userId = "user-config";
  const email = "config@example.com";

  await createSession(userId, email);

  const cookieOptions = mockCookieStore.set.mock.calls[0][2];
  const requiredKeys = ["httpOnly", "secure", "sameSite", "expires", "path"];

  for (const key of requiredKeys) {
    expect(cookieOptions).toHaveProperty(key);
  }

  expect(cookieOptions.httpOnly).toBe(true);
  expect(cookieOptions.sameSite).toBe("lax");
  expect(cookieOptions.path).toBe("/");
  expect(typeof cookieOptions.secure).toBe("boolean");
  expect(cookieOptions.expires).toBeInstanceOf(Date);
});