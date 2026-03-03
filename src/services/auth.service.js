import { pool } from "../config/db.config.js";
import { redis } from "../config/redis.config.js";
import { ApiError } from "../utils/error_class.js";
import { Resend } from "resend";

import "../bootstrap.js";

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { otpGenerator } from "../utils/otp_generator.js";

const userRegisterService = async ({ username, email, password }) => {
    const existingUser = await pool.query(
        `SELECT email FROM users WHERE email = $1`,
        [email]
    );

    if(existingUser.rows.length) {
        throw new ApiError(404, "User already exists with this email");
    }

    const otp = otpGenerator();
    const resend = new Resend(process.env.RESEND_API_KEY);
    const result = await resend.emails.send({
        from: "Easy Booking <onboarding@resend.dev>",
        to: `${email}`,
        subject: "Easy-Booking Verification Code",
        text: `Your Easy-Booking account verification code is: ${otp}`
    });

    if (!result.data) {
        console.log(result)
        throw new ApiError(result?.error?.statusCode, result?.error?.message);
    }

    console.log(result);
    
    const hashPassword = await bcrypt.hash(password, 10);

    const redisKey = `register:${email}`;
    const redisValue = JSON.stringify({
        "username": `${username}`,
        "email": `${email}`,
        "password": `${hashPassword}`,
        "otp": `${otp}`,
        "purpose": "Account verification"
    });

    await redis.set(redisKey, redisValue, { ex: 300 });
    const value = await redis.get(redisKey);
    return "Verification-pending";
};


const verifyAccountService = async(email, otp) => {
    const result = await redis.get(`register:${email}`);
    if(!result) {
        throw new ApiError(400, "OTP expired or invalid");
    }

    const pendingUser = JSON.parse(JSON.stringify(result));
    const savedOtp = pendingUser.otp;

    if(otp !== savedOtp) {
        throw new ApiError(400, "Invalid OTP");
    }

    const user = await pool.query(`
        INSERT INTO users
        (username, email, password)
        VALUES
        ($1, $2, $3)
        RETURNING id, username, email`,
        [pendingUser.username, pendingUser.email, pendingUser.password]
    );

    await redis.del(`register:${email}`);
    return user.rows[0];
}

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


export { userRegisterService, verifyAccountService, userLoginService, authMeService };