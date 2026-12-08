
import { describe, it, expect } from "vitest";
import { generateCsrfToken, verifyCsrfToken, } from "../src/utils/csrf.js";

describe("CSRF Utility", () => {
  it("should accept a valid CSRF token", () => {
    const { token, signedToken } = generateCsrfToken();

    const result = verifyCsrfToken(signedToken, token);

    expect(result).toBe(true);
  });

  it("should reject a missing signed token", () => {
    const result = verifyCsrfToken(undefined, "some-token");

    expect(result).toBe(false);
  });

  it("should reject a missing submitted token", () => {
    const { signedToken } = generateCsrfToken();

    const result = verifyCsrfToken(signedToken, undefined);

    expect(result).toBe(false);
  });

  it("should reject a malformed signed token", () => {
    const result = verifyCsrfToken("malformed-token", "some-token");

    expect(result).toBe(false);
  });

  it("should reject an expired CSRF token", () => {
    const { token, signedToken } = generateCsrfToken();
    const [originalToken, , signature] = signedToken.split(".");

    const expiredTimestamp = Date.now() - 16 * 60 * 1000;
    const expiredSignedToken =
      `${originalToken}.${expiredTimestamp}.${signature}`;

    const result = verifyCsrfToken(expiredSignedToken, token);

    expect(result).toBe(false);
  });

  it("should reject a CSRF token issued in the future", () => {
    const { token, signedToken } = generateCsrfToken();
    const [originalToken, , signature] = signedToken.split(".");

    const futureTimestamp = Date.now() + 60 * 1000;
    const futureSignedToken =
      `${originalToken}.${futureTimestamp}.${signature}`;

    const result = verifyCsrfToken(futureSignedToken, token);

    expect(result).toBe(false);
  });

  it("should reject an invalid signature", () => {
    const { token, signedToken } = generateCsrfToken();
    const [originalToken, issuedAt] = signedToken.split(".");

    const invalidSignedToken =
      `${originalToken}.${issuedAt}.${"0".repeat(64)}`;

    const result = verifyCsrfToken(invalidSignedToken, token);

    expect(result).toBe(false);
  });

  it("should reject a mismatched submitted token", () => {
    const { signedToken } = generateCsrfToken();

    const result = verifyCsrfToken(
      signedToken,
      "incorrect-token"
    );

    expect(result).toBe(false);
  });
});
