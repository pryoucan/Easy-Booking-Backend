import "./bootstrap.js";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { authRoute } from "./routes/auth.route.js";
import { movieRoute } from "./routes/movie.route.js";
import { theatreRoute } from "./routes/theatre.route.js";
import { pool } from "./config/db.config.js";
import { userRoute } from "./routes/user.route.js";
import { redis } from "./config/redis.config.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: ["http://localhost:5173"],
    credentials: true,
}));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/users", userRoute)
app.use("/api/v1/movies", movieRoute);
app.use("/api/v1/theatres", theatreRoute);


const startServer = async () => {
    await pool.query("SELECT 1");
    await redis.set("health", "ok");
    console.log("Redis connected successfully");
    try {
        app.listen(PORT, () => {
        console.log(`Server is running on port:${PORT}`);
    });
    }
    catch(error) {
        console.log("Start up failed:", error);
        process.exit(1);
    }
};

startServer();