import { pool } from "../config/db.config.js"

import { ApiError } from "../utils/error_class.js";
import bcrypt from "bcryptjs";

export const resetPasswordService = async (uId, newPassword) => {
    const hashPassword = await bcrypt.hash(newPassword, 10);
    const user = await pool.query(
        `UPDATE users
        SET password = $1
        WHERE id = $2
        RETURNING id`,
        [hashPassword, uId]
    );

    if(!user.rows.length) {
        throw new ApiError(401, "User not found");
    }

    return;
};