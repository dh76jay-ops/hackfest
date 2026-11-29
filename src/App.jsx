import { useState } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import {
  registerForHackathon,
  sendFeedback,
  isLoggedIn,
  isAdmin,
  logout,
} from "./api";

function App() {
  const [registration, setRegistration] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    skills: "",
  });
  const [feedback, setFeedback] = useState({
    name: localStorage.getItem("userName") || "",
    message: "",
    rating: 5,
  });
  const [loading, setLoading] = useState(false);
  const [regMsg, setRegMsg] = useState("");
  const [fbMsg, setFbMsg] = useState("");

  const handleRegistration = async (e) => {
    e.preventDefault();
    setRegMsg("");
    setLoading(true);
    try {
      const data = await registerForHackathon(registration);
      setRegMsg("✅ " + data.message);
      setRegistration({ name: "", email: "", phone: "", college: "", skills: "" });
    } catch (err) {
      setRegMsg("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    setFbMsg("");
    setLoading(true);
    try {
      const data = await sendFeedback({
        ...feedback,
        rating: Number(feedback.rating),
      });
      setFbMsg("✅ " + data.message);
      setFeedback({ ...feedback, message: "" });
    } catch (err) {
      setFbMsg("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {/* ================= NAVBAR ================= */}
      <header className="navbar">
        <div className="logo">
          HACK<span>FEST</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#schedule">Schedule</a>
          <a href="#challenges">Challenges</a>
          <a href="#projects">Projects</a>
          <a href="#team">Team</a>
          {isAdmin() && <Link to="/admin">Admin</Link>}
          {isLoggedIn() ? (
            <a
              href="#home"
              onClick={() => {
                logout();
                window.location.reload();
              }}
            >
              Logout
            </a>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>

        <a href="#register" className="nav-button">
          Register
        </a>
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section id="home" className="hero">
          <div className="hero-content">
            <div className="badge">⚡ THE NEXT BIG HACKATHON</div>

            <h1>
              Build. Create.
              <br />
              <span>Change the Future.</span>
            </h1>

            <p>
              Join developers, designers and innovators to build something
              meaningful in an exciting hackathon experience.
            </p>

            <div className="buttons">
              <a href="#register" className="btn btn-primary">
                Register Now →
              </a>
              <a href="#schedule" className="btn btn-secondary">
                Explore Event
              </a>
            </div>
          </div>
        </section>

        {/* ================= SCHEDULE ================= */}
        <section id="schedule" className="section">
          <p className="section-label">01 — SCHEDULE</p>

          <h2>
            Everything you need.
            <br />
            All in one place.
          </h2>

          <div className="cards">
            <div className="card">
              <span>01</span>
              <h3>Registration</h3>
              <p>Register your team and get ready for the challenge.</p>
            </div>

            <div className="card">
              <span>02</span>
              <h3>Hackathon</h3>
              <p>
                Build your idea, solve problems and create something amazing.
              </p>
            </div>

            <div className="card">
              <span>03</span>
              <h3>Finale</h3>
              <p>
                Present your project to judges and compete for exciting prizes.
              </p>
            </div>
          </div>
        </section>

        {/* ================= CHALLENGES ================= */}
        <section id="challenges" className="section yellow-section">
          <p className="section-label">02 — CHALLENGES</p>

          <h2>Choose your battlefield.</h2>

          <div className="challenge-grid">
            <div className="challenge">AI & ML</div>
            <div className="challenge">Web Development</div>
            <div className="challenge">FinTech</div>
            <div className="challenge">Open Innovation</div>
          </div>
        </section>

        {/* ================= PROJECTS ================= */}
        <section id="projects" className="section">
          <p className="section-label">03 — PROJECTS</p>

          <h2>Ideas become reality.</h2>

          <div className="project-card">
            <div>
              <p className="small-text">FEATURED PROJECT</p>
              <h3>Build something people remember.</h3>
              <p>
                Turn your idea into a working product and showcase your skills
                to the world.
              </p>
            </div>

            <div className="project-number">01</div>
          </div>
        </section>

        {/* ================= TEAM ================= */}
        <section id="team" className="section">
          <p className="section-label">04 — TEAM</p>

          <h2>Build your team.</h2>

          <p className="section-description">
            Create a team, invite your teammates and start building something
            amazing together.
          </p>

          <div className="team-actions">
            <div className="team-card">
              <span>01</span>
              <h3>Create a Team</h3>
              <p>
                Start your own team and invite other hackers to join your
                project.
              </p>
              <button type="button">Create Team →</button>
            </div>

            <div className="team-card">
              <span>02</span>
              <h3>Join a Team</h3>
              <p>
                Have a team code? Join your teammates and start building
                together.
              </p>
              <button type="button">Join Team →</button>
            </div>
          </div>
        </section>

        {/* ================= REGISTER ================= */}
        <section id="register" className="section">
          <p className="section-label">05 — REGISTRATION</p>

          <div className="register-container">
            <h1>Join the Hackathon</h1>

            <p className="register-subtitle">
              Register yourself and become part of the next generation of
              builders.
            </p>

            <form className="register-form" onSubmit={handleRegistration}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={registration.name}
                  onChange={(e) =>
                    setRegistration({ ...registration, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={registration.email}
                  onChange={(e) =>
                    setRegistration({ ...registration, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  placeholder="Enter your phone number"
                  value={registration.phone}
                  onChange={(e) =>
                    setRegistration({ ...registration, phone: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>College</label>
                <input
                  type="text"
                  placeholder="Enter your college name"
                  value={registration.college}
                  onChange={(e) =>
                    setRegistration({
                      ...registration,
                      college: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Skills</label>
                <input
                  type="text"
                  placeholder="React, Node.js, AI..."
                  value={registration.skills}
                  onChange={(e) =>
                    setRegistration({ ...registration, skills: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Register →"}
              </button>
              {regMsg && <p>{regMsg}</p>}
            </form>
          </div>
        </section>

        {/* ================= FEEDBACK ================= */}
        <section className="section feedback">
          <p className="section-label">06 — FEEDBACK</p>

          <h2>Tell us what you think.</h2>

          <form onSubmit={handleFeedback}>
            <input
              type="text"
              placeholder="Your name"
              value={feedback.name}
              onChange={(e) =>
                setFeedback({ ...feedback, name: e.target.value })
              }
              required
            />

            <select
              value={feedback.rating}
              onChange={(e) =>
                setFeedback({ ...feedback, rating: e.target.value })
              }
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {"⭐".repeat(n)}
                </option>
              ))}
            </select>

            <textarea
              placeholder="Write your feedback here..."
              value={feedback.message}
              onChange={(e) =>
                setFeedback({ ...feedback, message: e.target.value })
              }
              required
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Sending..." : "Submit Feedback"}
            </button>
            {fbMsg && <p>{fbMsg}</p>}
          </form>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer>
        <div className="logo">
          HACK<span>FEST</span>
        </div>

        <p>© 2026 HackFest. Build the future.</p>
      </footer>
    </div>
  );
}

export default App;