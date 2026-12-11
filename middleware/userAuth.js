const jwt = require("jsonwebtoken");
const jwtSecret = require("../config/jwt");
const User = require("../models/User");

const authenticate = async (req, res, next) => {
  try {
    // Get the authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Authentication token missing or malformed" });
    }

    // Extract the token (format: "Bearer <token>")
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, jwtSecret);

    // Find the user in the database to ensure they still exist
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res
        .status(401)
        .json({ message: "User not found or session expired" });
    }

    // Attach the user object to the request so controllers can use req.user
    req.user = user;

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    return res.status(500).json({ message: "Authentication failed" });
  }
};

module.exports = authenticate;
