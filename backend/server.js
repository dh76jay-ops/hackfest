require("dotenv").config();
const dns = require("dns");
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : "*",
  })
);
app.use(express.json({ limit: "100kb" }));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many attempts. Please try again later." },
});

/* ---------- Models ---------- */
const User = mongoose.model(
  "User",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true },
      role: { type: String, enum: ["user", "admin"], default: "user" },
    },
    { timestamps: true }
  )
);

const Registration = mongoose.model(
  "Registration",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
      college: { type: String, required: true, trim: true },
      course: { type: String, trim: true, default: "" },
      teamName: { type: String, trim: true, default: "" },
      teamMembers: { type: [String], default: [] },
      github: { type: String, trim: true, default: "" },
      experience: { type: String, trim: true, default: "" },
    },
    { timestamps: true }
  )
);

const Feedback = mongoose.model(
  "Feedback",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, trim: true, lowercase: true, default: "" },
      message: { type: String, required: true, trim: true, maxlength: 1000 },
      rating: { type: Number, min: 1, max: 5, default: 5 },
    },
    { timestamps: true }
  )
);

/* ---------- Helpers ---------- */
const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const isStrongPassword = (v) =>
  typeof v === "string" && v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
const isPhone = (v) => typeof v === "string" && /^[+\d][\d\s-]{8,14}$/.test(v.trim());
const str = (v) => (typeof v === "string" ? v.trim() : "");

const auth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Login required" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin")
    return res.status(403).json({ message: "Admin access only" });
  next();
};

/* ---------- Routes ---------- */
app.get("/", (req, res) => res.json({ status: "ok" }));

app.post("/api/signup", authLimiter, async (req, res, next) => {
  try {
    const name = str(req.body.name);
    const email = str(req.body.email).toLowerCase();
    const { password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });
    if (!isEmail(email)) return res.status(400).json({ message: "Invalid email" });
    if (!isStrongPassword(password))
      return res.status(400).json({
        message: "Password must be 8+ characters with letters and numbers",
      });

    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const role =
      process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.toLowerCase()
        ? "admin"
        : "user";
    await User.create({ name, email, password: hash, role });
    res.status(201).json({ message: "Signup successful" });
  } catch (err) {
    next(err);
  }
});

app.post("/api/login", authLimiter, async (req, res, next) => {
  try {
    const email = str(req.body.email).toLowerCase();
    const { password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.json({ message: "Login successful", token, name: user.name, role: user.role });
  } catch (err) {
    next(err);
  }
});

app.post("/api/register", async (req, res, next) => {
  try {
    const name = str(req.body.name);
    const email = str(req.body.email).toLowerCase();
    const phone = str(req.body.phone);
    const college = str(req.body.college);

    if (!name || !email || !phone || !college)
      return res
        .status(400)
        .json({ message: "Name, email, phone and college are required" });
    if (!isEmail(email)) return res.status(400).json({ message: "Invalid email" });
    if (!isPhone(phone)) return res.status(400).json({ message: "Invalid phone number" });

    const teamMembers = Array.isArray(req.body.teamMembers)
      ? req.body.teamMembers.map(str).filter(Boolean).slice(0, 10)
      : str(req.body.teamMembers)
      ? str(req.body.teamMembers).split(",").map((m) => m.trim()).filter(Boolean).slice(0, 10)
      : [];

    await Registration.create({
      name,
      email,
      phone,
      college,
      course: str(req.body.course),
      teamName: str(req.body.teamName),
      teamMembers,
      github: str(req.body.github),
      experience: str(req.body.experience),
    });
    res.status(201).json({ message: "Registration successful" });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: "This email is already registered" });
    next(err);
  }
});

app.post("/api/feedback", async (req, res, next) => {
  try {
    const name = str(req.body.name);
    const email = str(req.body.email).toLowerCase();
    const message = str(req.body.message);
    const rating = Number(req.body.rating) || 5;

    if (!name || !message)
      return res.status(400).json({ message: "Name and message are required" });
    if (email && !isEmail(email)) return res.status(400).json({ message: "Invalid email" });
    if (rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be 1 to 5" });

    await Feedback.create({ name, email, message, rating });
    res.status(201).json({ message: "Thanks for your feedback!" });
  } catch (err) {
    next(err);
  }
});

/* ---------- Admin (JWT + admin role) ---------- */
app.get("/api/admin/users", auth, adminOnly, async (req, res, next) => {
  try {
    res.json(await User.find().select("-password").sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

app.get("/api/admin/registrations", auth, adminOnly, async (req, res, next) => {
  try {
    res.json(await Registration.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

app.get("/api/admin/feedback", auth, adminOnly, async (req, res, next) => {
  try {
    res.json(await Feedback.find().sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

app.get("/api/admin/stats", auth, adminOnly, async (req, res, next) => {
  try {
    const [totalUsers, totalParticipants, teams, totalFeedback, recent] = await Promise.all([
      User.countDocuments(),
      Registration.countDocuments(),
      Registration.distinct("teamName", { teamName: { $ne: "" } }),
      Feedback.countDocuments(),
      Registration.find().sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({
      totalUsers,
      totalParticipants,
      totalTeams: teams.length,
      totalFeedback,
      recentRegistrations: recent,
    });
  } catch (err) {
    next(err);
  }
});

/* ---------- Errors ---------- */
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

/* ---------- Start ---------- */
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });