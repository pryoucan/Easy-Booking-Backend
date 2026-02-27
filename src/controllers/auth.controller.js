import { authMeService, userLoginService, userRegisterService } from "../services/auth.service.js";

const userRegister = async (req, res) => {
    try {
        const user = await userRegisterService(req.body);
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });
    }
    catch(error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error?.message || "Something went wrong"
        });
    }
};


const userLogin = async (req, res) => {
    try {
        const token = await userLoginService(req.body);
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });

        return res.status(200).json({
            success: true,
            message: "Logged in successfully",
            data: {}
        });
    }
    catch(error) {
        return res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || "Something went wrong",
        });
    }
};


const userLogout = async (req, res) => {
    try {
        res.cookie("token", "", {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 0
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
            data: {}
        });
    }
    catch(error) {
        return res.status(error?.statusCode || 500).json({
            success: false,
            message: error?.message || "Something went wrong"
        });
    }
};


const authMe = async (req, res) => {
    const uId = req.user.id;
    try {
        const user = await authMeService(uId);
        return res.status(200).json({
            success: true,
            message: "User details fetched successfully",
            data: user
        });
    }
    catch(error) {
        return res.status(error?.status || 500).json({
            success: false,
            message: error?.message || "Something went wrong"
        });
    }
};



export { userRegister, userLogin, userLogout, authMe };