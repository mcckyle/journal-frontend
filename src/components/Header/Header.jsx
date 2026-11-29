//Filename: Header.jsx
//Author: Kyle McColgan
//Date: 28 November 2026
//Description: This file contains the Header component for the Gratitude Journal React project.

import { useEffect, useState, useContext, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from '../../context/AuthContext';
import "./Header.css";  // Import the CSS file here.

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const avatarRef = useRef(null);
  const navigate = useNavigate();
  
  //Click-outside listener.
  useEffect(() => {
	  if (!menuOpen)
	  {
		  return;
	  }
	  
	  const handlePointerDown = (event) => {
		  if (!avatarRef.current?.contains(event.target))
		  {
			  setMenuOpen(false);
		  }
	  };
	  const handleKeyDown = (event) => {
		  if (event.key === "Escape")
		  {
			  setMenuOpen(false);
		  }
	  };
	  
	  document.addEventListener("pointerdown", handlePointerDown);
	  document.addEventListener("keydown", handleKeyDown);
	  
	  return () => {
		  document.removeEventListener("pointerdown", handlePointerDown);
		  document.removeEventListener("keydown", handleKeyDown);
	  };
  }, [menuOpen]);
  
  const closeMenu = () => setMenuOpen(false);
  const handleLogout = async () => {
	  closeMenu();
	  await logout(); //Call global logout logic.
	  navigate("/login"); //Redirect AFTER logout state is fully cleared.
  };
  const navItems = [
   { to: "/", label: "Home", end: true },
   { to: "/calendar", label: "Calendar" },
   { to: "/entries", label: "Timeline" },
   { to: "/profile", label: "Profile" },
  ];
  
  return (
	  <header className="header">
		<div className="header-container">
		  <Link
		    to="/"
			className="logo-text"
			aria-label="Gratitude Journal home"
		  >
		    Gratitude Journal
		  </Link>
		
		{/* Main Navigation */}
		<nav className="nav-links" aria-label="Main navigation">
		  {navItems.map(({ to, label, end }) => (
		    <NavLink
			  key={to}
			  to={to}
			  end={end}
			  className={({ isActive }) =>
			    `nav-link${isActive ? " active" : ""}`
		      }
			>
			{label}
		    </NavLink>
           ))}
		</nav>
		
		{/* Auth / User Avatar */}
		<div className="auth-section">
		  {user ? (
		    <div className="avatar-wrapper" ref={avatarRef}>
			  <button
			    type="button"
				className="avatar-circle"
				onClick={() => setMenuOpen((open) => !open)}
				aria-label="Open account menu"
				aria-expanded={menuOpen}
				aria-haspopup="true"
			  >
			    {user.username?.trim().charAt(0).toUpperCase() || "?"}
			  </button>
			  
			  {menuOpen && (
			  <div className="avatar-menu">
			    <Link
				  to="/entries"
				  className="avatar-menu-item"
				  onClick={closeMenu}
				>
				  My Timeline
				</Link>
				
				<Link
				  to="/profile"
				  className="avatar-menu-item"
				  onClick={closeMenu}
				>
				  Profile
				</Link>
				<Link
				  to="/settings"
				  className="avatar-menu-item"
				  onClick={closeMenu}
				>
				  Settings
				</Link>
				<div className="avatar-menu-divider" />
				<button
				  type="button"
				  className="avatar-menu-item logout"
				  onClick={handleLogout}
				>
				  Logout
				</button>
			  </div>
			  )}
			</div>
		) : (
		  <>
		    <Link to="/login" className="auth-btn">Login</Link>
		    <Link to="/register" className="auth-btn register-btn">Register</Link>
		  </>
		)}
		</div>
	  </div>
	    <nav className="mobile-nav" aria-label="Mobile navigation">
		  {navItems.map(({ to, label, end }) => (
		    <NavLink
			  key={to}
			  to={to}
			  end={end}
			  className={({ isActive }) =>
			    `mobile-nav-link${isActive ? " active" : ""}`
		      }
			>
			  {label}
		    </NavLink>
           ))}
		</nav>
	</header>
  );
};

export default Header;