import { useState } from "react";
import { loadDB, saveDB, getSession, setSession } from "./storage";
import Login from "./components/Login";
import Discover from "./components/Discover";
import Feed from "./components/Feed";
import Manage from "./components/Manage";
import Dashboard from "./components/Dashboard";

// STEP 2 - Root component.
// It holds the database and the logged-in user, and decides which page to show.
export default function App() {
  const [db, setDb] = useState(loadDB);
  const [user, setUser] = useState(getSession);
  const [page, setPage] = useState("discover");

  // Every change in the app goes through update(): copy db -> change it -> save -> re-render
  const update = (change) => {
    const copy = structuredClone(db);
    change(copy);
    saveDB(copy);
    setDb(copy);
  };

  const handleLogin = (loggedUser) => {
    setSession(loggedUser);
    setUser(loggedUser);
    setPage(loggedUser.role === "listener" ? "discover" : "dashboard");
  };

  const handleLogout = () => {
    setSession(null);
    setUser(null);
  };

  if (!user) return <Login db={db} update={update} onLogin={handleLogin} />;

  // Role based menu: each role only sees what it is allowed to use
  const menus = {
    listener: [["discover", "Discover"], ["feed", "My feed"]],
    creator: [["dashboard", "Dashboard"], ["manage", "My podcasts"], ["discover", "Discover"]],
    admin: [["dashboard", "Dashboard"], ["manage", "All podcasts"], ["discover", "Discover"]],
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1 className="logo">PodcastHub</h1>
        <nav>
          {menus[user.role].map(([key, label]) => (
            <button key={key} className={page === key ? "nav-btn active" : "nav-btn"} onClick={() => setPage(key)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p>{user.name}</p>
          <small>{user.role}</small>
          <button className="btn-light" onClick={handleLogout}>Log out</button>
        </div>
      </aside>

      <main className="content">
        {page === "discover" && <Discover db={db} update={update} user={user} />}
        {page === "feed" && <Feed db={db} user={user} />}
        {page === "manage" && <Manage db={db} update={update} user={user} />}
        {page === "dashboard" && <Dashboard db={db} user={user} />}
      </main>
    </div>
  );
}
