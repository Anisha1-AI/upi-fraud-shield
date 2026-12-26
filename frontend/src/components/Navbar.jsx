import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center w-full">
      <Link to="/" className="flex items-center space-x-2 group">
        <ShieldCheck className="text-dark-glow w-8 h-8 group-hover:scale-110 transition-transform duration-300" />
        <span className="text-xl font-bold tracking-wider neon-text text-white">
          UPI FRAUD SHIELD
        </span>
      </Link>
      
      <div className="hidden md:flex space-x-6 items-center">
        <NavLink to="/" label="Home" />
        <NavLink to="/about" label="About" />
        <NavLink to="/detect" label="Detect Fraud" />
        <NavLink to="/dashboard" label="Dashboard" />
        {isLoggedIn ? (
          <button onClick={handleLogout} className="px-5 py-2 rounded-full font-semibold transition-all duration-300 bg-red-400 hover:bg-opacity-80 text-black">
            Logout
          </button>
        ) : (
          <Link to="/login" className="px-5 py-2 rounded-full font-semibold transition-all duration-300 bg-dark-glow hover:bg-opacity-80 text-black">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

const NavLink = ({ to, label }) => (
  <Link to={to} className="text-gray-300 hover:text-dark-glow transition-colors duration-300 font-medium">
    {label}
  </Link>
);

export default Navbar;
