const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

dotenv.config();

const app = express();

/* =====================================================
   MIDDLEWARE
===================================================== */

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());


/* =====================================================
   MONGODB CONNECTION
===================================================== */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });


/* =====================================================
   USER MODEL
===================================================== */

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);


/* =====================================================
   FEEDBACK MODEL
===================================================== */

const feedbackSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Feedback = mongoose.model("Feedback", feedbackSchema);


/* =====================================================
   HACKATHON REGISTRATION MODEL
===================================================== */

const registrationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    college: {
      type: String,
      required: true,
      trim: true,
    },

    branch: {
      type: String,
      trim: true,
    },

    teamName: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Registration = mongoose.model(
  "Registration",
  registrationSchema
);


/* =====================================================
   HOME / HEALTH CHECK
===================================================== */

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Hackfest backend is running",
  });
});


/* =====================================================
   SIGNUP
===================================================== */

app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "Signup successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      message: "Signup failed",
    });
  }
});


/* =====================================================
   LOGIN
===================================================== */

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: "user",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed",
    });
  }
});


/* =====================================================
   FEEDBACK
===================================================== */

app.post("/api/feedback", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "All feedback fields are required",
      });
    }

    await Feedback.create({
      name,
      email,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
    });
  } catch (error) {
    console.error("Feedback error:", error);

    res.status(500).json({
      message: "Feedback submission failed",
    });
  }
});


/* =====================================================
   HACKATHON REGISTRATION
===================================================== */

app.post("/api/register", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      college,
      branch,
      teamName,
    } = req.body;

    if (!name || !email || !phone || !college) {
      return res.status(400).json({
        message:
          "Name, email, phone and college are required",
      });
    }

    const existingRegistration =
      await Registration.findOne({
        email: email.toLowerCase(),
      });

    if (existingRegistration) {
      return res.status(400).json({
        message: "You are already registered",
      });
    }

    const registration = await Registration.create({
      name,
      email: email.toLowerCase(),
      phone,
      college,
      branch,
      teamName,
    });

    res.status(201).json({
      success: true,
      message: "Hackathon registration successful",
      registrationId: registration._id,
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Registration failed",
    });
  }
});


/* =====================================================
   ADMIN AUTH MIDDLEWARE
===================================================== */

const adminAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Admin access denied",
      });
    }

    req.admin = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired admin token",
    });
  }
};


/* =====================================================
   ADMIN LOGIN
===================================================== */

app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;

  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign(
      {
        email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.json({
      success: true,
      message: "Admin login successful",
      token,
    });
  }

  return res.status(401).json({
    message: "Invalid admin credentials",
  });
});


/* =====================================================
   ADMIN - GET REGISTRATIONS
===================================================== */

app.get(
  "/api/admin/registrations",
  adminAuth,
  async (req, res) => {
    try {
      const registrations =
        await Registration.find().sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        count: registrations.length,
        registrations,
      });
    } catch (error) {
      console.error(
        "Admin registration fetch error:",
        error
      );

      res.status(500).json({
        message: "Could not fetch registrations",
      });
    }
  }
);


/* =====================================================
   ADMIN - GET FEEDBACK
===================================================== */

app.get(
  "/api/admin/feedback",
  adminAuth,
  async (req, res) => {
    try {
      const feedback =
        await Feedback.find().sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        count: feedback.length,
        feedback,
      });
    } catch (error) {
      console.error(
        "Admin feedback fetch error:",
        error
      );

      res.status(500).json({
        message: "Could not fetch feedback",
      });
    }
  }
);


/* =====================================================
   ADMIN - GET USERS
===================================================== */

app.get(
  "/api/admin/users",
  adminAuth,
  async (req, res) => {
    try {
      const users = await User.find()
        .select("-password")
        .sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.error(
        "Admin users fetch error:",
        error
      );

      res.status(500).json({
        message: "Could not fetch users",
      });
    }
  }
);


/* =====================================================
   ADMIN DASHBOARD STATS
===================================================== */

app.get(
  "/api/admin/stats",
  adminAuth,
  async (req, res) => {
    try {
      const users = await User.countDocuments();
      const registrations =
        await Registration.countDocuments();
      const feedback = await Feedback.countDocuments();

      res.json({
        success: true,
        stats: {
          users,
          registrations,
          feedback,
        },
      });
    } catch (error) {
      console.error(
        "Admin stats error:",
        error
      );

      res.status(500).json({
        message: "Could not fetch dashboard stats",
      });
    }
  }
);


/* =====================================================
   START SERVER
===================================================== */

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});