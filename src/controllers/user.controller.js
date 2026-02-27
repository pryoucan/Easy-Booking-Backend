import { resetPasswordService } from "../services/user.service.js"

export const resetPassword = async (req, res) => {
    const uId = req.params.uId;
    const { newPassword } = req.body;
    try {
        await resetPasswordService(uId, newPassword);
        return res.status(200).json({
            success: true,
            message: "Password updated successfully",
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