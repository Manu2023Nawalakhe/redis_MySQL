const db = require("../config/db");
const redis = require("../config/redis");

const USER_KEY = "USER";

module.exports = {

    // ➤ CREATE
    createUser: async (user) => {
        const [result] = await db.query(
            "INSERT INTO users (name, email, phone) VALUES (?, ?, ?)",
            [user.name, user.email, user.phone]
        );

        const insertedUser = { id: result.insertId, ...user };

        // store in redis
        await redis.hSet(USER_KEY, insertedUser.id, JSON.stringify(insertedUser));

        return insertedUser;
    },

    // ➤ GET USER (CHECK REDIS FIRST)
    getUser: async (id) => {

        const cachedUser = await redis.hGet(USER_KEY, id);
        if (cachedUser) {
            console.log("⚡ Returning from Redis Cache");
            return JSON.parse(cachedUser);
        }

        const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);

        if (rows.length === 0) return null;

        await redis.hSet(USER_KEY, id, JSON.stringify(rows[0])); // save to cache

        return rows[0];
    },

    // ➤ GET ALL USERS
    getAllUsers: async () => {
        const cached = await redis.hGetAll(USER_KEY);

        if (Object.keys(cached).length > 0) {
            return Object.values(cached).map((v) => JSON.parse(v));
        }

        const [rows] = await db.query("SELECT * FROM users");

        for (let user of rows) {
            await redis.hSet(USER_KEY, user.id, JSON.stringify(user));
        }

        return rows;
    },

    // ➤ DELETE USER
    deleteUser: async (id) => {
        await db.query("DELETE FROM users WHERE id = ?", [id]);
        await redis.hDel(USER_KEY, id);
    }
};
