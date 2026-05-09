const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
	const { username, password } = req.body;

	if (!username || !password) {
		return res.send("Missing fields");
	}

	try {
		const hash = await bcrypt.hash(password, 10);

		db.query(
			"INSERT INTO users (username, password) VALUES (?, ?)",
			[username, hash],
			(err) => {
				if (err) {
					console.error(err);
					return res.send("User already exists");
				}
				res.send("Registered successfully");
			},
		);
	} catch (err) {
		res.send("Error registering user");
	}
});

// Login
router.post("/login", (req, res) => {
	const { username, password } = req.body;

	db.query(
		"SELECT * FROM users WHERE username = ?",
		[username],
		async (err, results) => {
			if (err) return res.send("DB error");
			if (results.length === 0) return res.send("User not found");

			const user = results[0];

			const match = await bcrypt.compare(password, user.password);
			if (!match) return res.send("Invalid password");

			req.session.user = user;
			res.send("Login successful");
		},
	);
});

module.exports = router;
