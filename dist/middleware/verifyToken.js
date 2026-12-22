import { createRemoteJWKSet, jwtVerify } from "jose";
const FRONTEND_URL = process.env.FRONTEND_URL;
const JWKS = createRemoteJWKSet(new URL(`${FRONTEND_URL}/api/auth/jwks`));
export const verifyJWT = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;
        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access.",
            });
        }
        const token = authorization.split(" ")[1];
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: FRONTEND_URL,
            audience: FRONTEND_URL,
            requiredClaims: ["exp", "sub"],
        });
        if (!payload.sub) {
            return res.status(401).json({
                success: false,
                message: "Invalid token subject.",
            });
        }
        req.user = {
            ...payload,
            sub: payload.sub,
        };
        console.log(payload);
        next();
    }
    catch (error) {
        console.error("JWT verification error:", error);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token.",
        });
    }
};
//# sourceMappingURL=verifyToken.js.map