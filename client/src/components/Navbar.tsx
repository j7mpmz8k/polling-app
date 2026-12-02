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

  let userNavLinks = null;
  let authSection = (
    <>
      <Link to="/login">Login</Link>
      <Link to="/register" className="btn btn-logout">
        Register
      </Link>
    </>
  );

  if (user) {
    userNavLinks = (
      <>
        <Link to="/polls/new">Create Poll</Link>
        <Link to="/my-polls">My Polls</Link>
      </>
    );
    authSection = (
      <>
        <span className="navbar-user">Hi, {user.username}</span>
        <button onClick={handleLogout} className="btn btn-logout">
          Logout
        </button>
      </>
    );
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">
          <img src={logo} alt="Polling App" className="navbar-logo" />
          <span>Polling App</span>
        </Link>
      </div>
      <div className="navbar-nav">
        <Link to="/">Browse Polls</Link>
        {userNavLinks}
      </div>
      <div className="navbar-auth">{authSection}</div>
    </nav>
  );
}

export default Navbar;
