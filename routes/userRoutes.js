const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// REGISTER
router.post("/register", async (req, res) => {
try {
const { username, email, password } = req.body;

const exist = await User.findOne({ email });
if (exist) return res.status(400).json({ msg: "Email already in use." });

const newUser = await User.create({ username, email, password });

const safeUser = {
_id: newUser._id,
username: newUser.username,
email: newUser.email
};

res.status(201).json(safeUser);
} catch (err) {
res.status(500).json({ msg: "Server error" });
}
});

// LOGIN
router.post("/login", async (req, res) => {
try {
const { email, password } = req.body;

const user = await User.findOne({ email });
if (!user) return res.status(400).json({ msg: "Incorrect email or password." });

const match = await user.isCorrectPassword(password);
if (!match) return res.status(400).json({ msg: "Incorrect email or password." });

const token = jwt.sign(
{ id: user._id, username: user.username },
process.env.JWT_SECRET,
{ expiresIn: "1h" }
);

res.json({
token,
user: {
_id: user._id,
username: user.username,
email: user.email
}
});
} catch (err) {
res.status(500).json({ msg: "Server error" });
}
});

module.exports = router;
