import { prisma } from "../lib/prisma.js";
import { verifyAccessToken } from "../utils/token.js";

const authenticate = async (req, res, next) => {
  const authHeader = req.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ") ) {
    return res.status(401).json({
      message: "Authentication Required"
    })
  }

  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.sub
      },
      select: {
        id: true
      }
    })

    if(!user) {
      return res.status(401).json({
        message: "User no longer exists."
      });
    }

    req.user = user;

    next();


  } catch (error) {
    next(error)
  }
}

export default authenticate;