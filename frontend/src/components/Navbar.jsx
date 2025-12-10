import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, greeting } = useContext(AuthContext);

  return (
    <nav className="backdrop-blur-md bg-white/60 border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">

        <Link to="/" className="text-2xl font-bold text-indigo-600 tracking-tight">
          BookShelf
        </Link>

        <div className="flex items-center gap-5 text-gray-700">
          <Link to="/" className="hover:text-indigo-600 transition">Home</Link>
          <Link to="/books" className="hover:text-indigo-600 transition">Books</Link>

          {user ? (
            <>
              {/* PROMJENA OVDJE: Profile -> greeting */}
              <Link 
                to="/profile" 
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition font-medium shadow-md hover:shadow-lg"
              >
                {greeting}
              </Link>
              <button 
                onClick={logout}
                className="px-3 py-1.5 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600 transition">Login</Link>
              <Link 
                to="/register" 
                className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}