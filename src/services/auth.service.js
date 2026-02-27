import pool from "../config/db.config.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import { ApiError } from "../utils/error_class.js";

const userRegisterService = async ({ username, email, password }) => {
    const existingUser = await pool.query(
        `SELECT email FROM users WHERE email = $1`,
        [email]
    );

    if(existingUser.rows.length) {
        throw new ApiError(404, "User already exists with this email");
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await pool.query(
        `INSERT INTO users (username, email, password) 
        VALUES ($1, $2, $3)
        RETURNING *`,
        [username, email, hashPassword]
    );

    return user.rows[0];
};


const userLoginService = async ({ email, password }) => {
    const user = await pool.query(
        `SELECT id, username, email, password FROM users WHERE email = $1`,
        [email]
    );

    if(!user.rows.length || !(await bcrypt.compare(password, user.rows[0].password))) {
        throw new ApiError(401, "Invalid credentails");
    }

    const token = jwt.sign({
        id: user.rows[0].id, 
        username: user.rows[0].username },
        process.env.JWT_KEY,
        { expiresIn: '7d' }
    );

    return token;
};

const authMeService = async (uId) => {
    const user = await pool.query(
        `SELECT id, username, email FROM users
        WHERE id = $1`,
        [uId]
    );

    if(!user.rows.length) {
        throw new ApiError(401, "User not found");
    }

    return user.rows[0];
};


export { userRegisterService, userLoginService, authMeService };