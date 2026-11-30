import crypto from "node:crypto";
import { env } from "../config/env.js";


export const generateCsrfToken = () => {
  const token = crypto.randomBytes(32).toString("hex");
  const issuedAt = Date.now().toString();

  const signature = crypto
    .createHmac("sha256", env.CSRF_SECRET)
    .update(`${token}.${issuedAt}`)
    .digest("hex");

    return {
      token, 
      signedToken: `${token}.${issuedAt}.${signature}`,
    }
}

export const verifyCsrfToken = ( signedToken, submittedToken ) => {
  if ( !signedToken || !submittedToken ) {
    return false;
  }

  const [token, issuedAt, signature] = signedToken.split(".");

  if (!token || !signature || !issuedAt) {
    return false;
  }

  // Check token expiration (15 minutes).
  const tokenAge = Date.now() - Number(issuedAt);

  if ( !Number.isSafeInteger(Number(issuedAt)) || tokenAge < 0 || tokenAge > 15 * 60 * 1000) {
    return false;
  }

  // Recreate the expected HMAC signature.
  const expectedSignature = crypto
    .createHmac("sha256", env.CSRF_SECRET)
    .update(`${token}.${issuedAt}`)
    .digest("hex")


  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (signatureBuffer.length !== expectedBuffer.length 
      || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false;
  }

  const tokenBuffer = Buffer.from(token);
  const submittedBuffer = Buffer.from(submittedToken);

  return (
    tokenBuffer.length === submittedBuffer.length &&
    crypto.timingSafeEqual(tokenBuffer, submittedBuffer)
  );
}