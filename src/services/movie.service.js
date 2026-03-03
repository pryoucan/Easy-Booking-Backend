import { pool } from "../config/db.config.js";
import { ApiError } from "../utils/error_class.js";


const getMovieByNameService = async (q) => {
    if (q?.m) {
        const movie = await pool.query(
            `SELECT * FROM movies WHERE title = $1`,
            [q.m]
        );

        if (!movie.rows.length) {
            throw new ApiError(404, "Movie not found");
        }
        return movie.rows[0];
    }

    const pagination = {};
    pagination.limit = Math.min(Math.max(parseInt(q?.limit) || 10, 4), 100);
    pagination.skip = parseInt(q?.skip || 0);


    const movies = await pool.query(
        `SELECT * FROM movies ORDER BY release_date DESC
        LIMIT $1 OFFSET $2`,
        [pagination.limit, pagination.skip]
    );

    return movies.rows;
};


const getMovieByIdService = async (mId) => {
    const movie = await Movie.findById(mId);
    if(!movie) {
        const error = new Error("Movie not found");
        error.statusCode = 404;
        throw error;
    }
    return movie;
};


const createMovieService = async (data) => {
    const movie = await pool.query(
        `INSERT INTO movies (
        title, synopsis, cast_members, crew, genre, language, duration,
        release_date, pg_rating, trailer, cover_image)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
            data.title,
            data.synopsis,
            data.cast_members,
            data.crew,
            data.genre,
            data.language,
            data.duration,
            data.release_date,
            data.pg_rating,
            data.trailer,
            data.cover_image
        ]
    );

    return movie.rows[0];
};


const updateMovieService = async(mId, data) => {
    const safeBody = {};
    for(const [key, value] of Object.entries(data)) {
        if(value !== undefined) {
            safeBody[key] = value;
        }
    }

    if(!Object.entries(safeBody).length) {
        throw new ApiError(401, "Cannot process empty request");
    }

    const setClause = [];
    const values = [];
    let index = 1;
    
    for(const [key, value] of Object.entries(safeBody)) {
        setClause.push(`${key} = $${index++}`);
        values.push(value);
    }

    const query = 
    `
    UPDATE movies
    SET ${setClause.join(", ")}
    WHERE id = $${index}
    RETURNING *
    `;

    const movie = await pool.query(query, [...values, mId]);

    if(!movie.rows.length) {
        throw new ApiError(404, "Movie not found");
    }

    return movie.rows[0];
};


const deleteMovieService = async(mId) => {
    const result = await pool.query(
        `DELETE FROM movies WHERE id = $1`,
        [mId]
    );
    return result;
};


export { 
    getMovieByNameService,
    getMovieByIdService,
    createMovieService,
    updateMovieService,
    deleteMovieService
};