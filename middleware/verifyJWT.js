const jwt = require("jsonwebtoken");

const verifyJWT = (req, res, next) => {
  try {
    // 1. Get token from cookie
    const token = req.cookies.token;

    // 2. If no token, user is not logged in
    if (!token) {
      return res.redirect("/login");
    }

    // 3. Verify token
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
      if (err) {
        console.error("JWT verification failed:", err.message);
        return res.redirect("/login");
      }

      // 4. Attach user data to request
      req.user = decoded.user;

      // 5. Continue to protected route
      next();
    });
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.redirect("/login");
  }
};

module.exports = verifyJWT;
