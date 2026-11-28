const jwt = require("jsonwebtoken");
const User = require("../model/User");

const protect = async (req, res, next) => {
    let token;

    // Check Authorization header
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer ")
    ) {
        try {
            // Get token from "Bearer TOKEN"
            token = req.headers.authorization.split(" ")[1];

            // Verify token
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // Find user from token ID
            req.user = await User.findById(decoded.id).select("-password");

            // User doesn't exist
            if (!req.user) {
                return res.status(401).json({
                    message: "User not found"
                });
            }

            // Continue to next middleware/controller
            next();

        } catch (error) {
            console.error("Auth middleware error:", error.message);

            return res.status(401).json({
                message: "Not authorized, token failed"
            });
        }
    }

    // No token provided
    if (!token) {
        return res.status(401).json({
            message: "Not authorized, no token"
        });
    }
};

module.exports = {
    protect
};