import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, signup } from "./api";

export default function Auth({ mode }) {
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!form.email.trim() || !form.password || (!isLogin && !form.name.trim()))
      return setMsg("Saari fields bharo");
    if (!isLogin && form.password.length < 8)
      return setMsg("Password 8+ characters ka ho, letters aur numbers ke saath");
    setLoading(true);
    try {
      if (isLogin) {
        const d = await login(form.email, form.password);
        navigate(d.role === "admin" ? "/admin" : "/");
      } else {
        await signup(form.name, form.email, form.password);
        setMsg("✅ Signup successful! Login page par ja rahe hain...");
        setTimeout(() => navigate("/login"), 1200);
      }
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="register-container">
        <h1>{isLogin ? "Welcome back" : "Create account"}</h1>
        <p className="register-subtitle">
          {isLogin ? "Login to continue." : "Sign up to join the hackathon."}
        </p>
        <form className="register-form" onSubmit={onSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" placeholder="Enter your full name" value={form.name} onChange={onChange} />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" placeholder="Enter your email" value={form.email} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Enter your password" value={form.password} onChange={onChange} />
          </div>
          <button type="submit" className="register-submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Login →" : "Sign up →"}
          </button>
          {msg && <p>{msg}</p>}
        </form>
        <p style={{ marginTop: 16 }}>
          {isLogin ? <>Naya hai? <Link to="/signup">Sign up</Link></> : <>Account hai? <Link to="/login">Login</Link></>}
          {" · "}<Link to="/">Home</Link>
        </p>
      </div>
    </section>
  );
}