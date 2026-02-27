import jwt from "jsonwebtoken";

export const authMiddleware = async(req, res, next) => {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const decode = await jwt.verify(token, process.env.JWT_KEY);
        req.user = decode;
        return next();
    }
    catch(error) {
        return res.status(401).json({ message: "Invlaid token" });
    }
};