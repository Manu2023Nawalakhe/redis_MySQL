const db = require("../config/db");
const redis = require("../config/redis");

// =======================
// CREATE USER
// =======================
exports.create = async (req, res) => {
    try {
        const { name, email } = req.body;

        const [result] = await db.query(
            "INSERT INTO users (name, email) VALUES (?, ?)",
            [name, email]
        );

        const newUser = { id: result.insertId, name, email };

        // Save to redis
        await redis.hSet("users", newUser.id.toString(), JSON.stringify(newUser));

        res.json({ message: "User created", data: newUser });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// =======================
// GET ONE USER
// =======================
exports.findOne = async (req, res) => {
    try {
        const { id } = req.params;

        const cached = await redis.hGet("users", id);

        if (cached) {
            console.log("CACHE HIT");
            return res.json(JSON.parse(cached));
        }

        console.log("CACHE MISS");

        const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const user = rows[0];

        await redis.hSet("users", id, JSON.stringify(user));

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// =======================
// GET ALL USERS
// =======================
exports.findAll = async (req, res) => {
    try {
        const cachedUsers = await redis.hGetAll("users");

        if (Object.keys(cachedUsers).length > 0) {
            console.log("CACHE HIT (All Users)");
            const users = Object.values(cachedUsers).map(JSON.parse);
            return res.json(users);
        }

        console.log("CACHE MISS (All Users)");

        const [rows] = await db.query("SELECT * FROM users");

        rows.forEach(user => {
            redis.hSet("users", user.id.toString(), JSON.stringify(user));
        });

        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

// =======================
// DELETE USER
// =======================
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query("DELETE FROM users WHERE id = ?", [id]);

        await redis.hDel("users", id);

        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};
