import { verifyCsrfToken } from "../utils/csrf.js";

const verifyCsrf = (req, res, next) => {
  const signedCookie = req.cookies.csrfToken;
  const submittedToken = req.get("X-CSRF-Token");

  const isValid = verifyCsrfToken(signedCookie, submittedToken);

  if (!isValid) {
    return res.status(403).json({
      message: "Invalid or missing CSRF token.",
    });
  }

  next();
};

export default verifyCsrf;