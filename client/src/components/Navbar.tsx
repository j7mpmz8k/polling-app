import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import logo from "../assets/logo.png";

function Navbar() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/"><img src={logo} alt="My App" className="navbar-logo" /></Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Browse Polls</Link>
        {user ? (
          <>
            <Link to="/polls/new">Create Poll</Link>
            <Link to="/my-polls">My Polls</Link>
            <span className="navbar-user">Hi, {user.username}</span>
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
