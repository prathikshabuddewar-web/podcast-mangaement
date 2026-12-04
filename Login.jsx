import { useState } from "react";
import { uid } from "../storage";

// STEP 3 - User authentication (login + register for Creator / Listener).
// Admin accounts are created by us in the seed data, nobody can register as admin.
export default function Login({ db, update, onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "listener" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (isRegister) {
      if (!form.name || !form.email || form.password.length < 6) {
        return setError("Fill all fields. Password needs at least 6 characters.");
      }
      if (db.users.some((u) => u.email === form.email)) {
        return setError("This email is already registered.");
      }
      const newUser = { id: uid(), ...form };
      update((data) => data.users.push(newUser));
      onLogin(newUser);
    } else {
      const found = db.users.find((u) => u.email === form.email && u.password === form.password);
      if (!found) return setError("Wrong email or password.");
      onLogin(found);
    }
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleSubmit}>
        <h1 className="logo dark">PodcastHub</h1>
        <p className="muted">{isRegister ? "Create your account" : "Log in to continue"}</p>

        {isRegister && <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} />}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
        {isRegister && (
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="listener">I want to listen</option>
            <option value="creator">I want to publish podcasts</option>
          </select>
        )}

        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">{isRegister ? "Sign up" : "Log in"}</button>
        <button type="button" className="link-btn" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already have an account? Log in" : "New here? Create an account"}
        </button>

        {!isRegister && (
          <small className="muted">
            Demo: admin@pod.com / admin123 · creator@pod.com / creator123 · listener@pod.com / listener123
          </small>
        )}
      </form>
    </div>
  );
}
