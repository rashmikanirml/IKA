import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          ✨ IKA
        </Link>

        <div className="hidden md:flex gap-6 items-center">
          <Link to="/" className="hover:opacity-80 transition">
            Home
          </Link>
          <Link to="/cart" className="hover:opacity-80 transition">
            Cart
          </Link>

          {user ? (
            <>
              <Link to="/wishlist" className="hover:opacity-80 transition">
                ❤️ Wishlist
              </Link>
              <Link to="/orders" className="hover:opacity-80 transition">
                Orders
              </Link>
              <Link to="/profile" className="hover:opacity-80 transition">
                {user.firstName}
              </Link>
              <Link to="/new-designs" className="hover:opacity-80 transition">
                New Designs
              </Link>
              {user.role === 'seller' && (
                <>
                  <Link to="/seller" className="hover:opacity-80 transition">
                    Sell
                  </Link>
                </>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:opacity-80 transition">
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="bg-white text-primary px-4 py-2 rounded font-bold hover:bg-gray-100 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hover:opacity-80 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-white text-primary px-4 py-2 rounded font-bold hover:bg-gray-100 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden"
        >
          ☰
        </button>
      </nav>

      {isMenuOpen && (
        <div className="md:hidden bg-black bg-opacity-20 p-4">
          <Link to="/" className="block py-2 hover:bg-opacity-30">
            Home
          </Link>
          <Link to="/cart" className="block py-2 hover:bg-opacity-30">
            Cart
          </Link>
          {user ? (
            <>
              <Link to="/wishlist" className="block py-2 hover:bg-opacity-30">
                ❤️ Wishlist
              </Link>
              <Link to="/orders" className="block py-2 hover:bg-opacity-30">
                Orders
              </Link>
              <Link to="/profile" className="block py-2 hover:bg-opacity-30">
                Profile ({user.firstName})
              </Link>
              <Link to="/new-designs" className="block py-2 hover:bg-opacity-30">
                New Designs
              </Link>
              {user.role === 'seller' && (
                <>
                  <Link to="/seller" className="block py-2 hover:bg-opacity-30">
                    Sell
                  </Link>
                </>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className="block py-2 hover:bg-opacity-30">
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="block w-full text-left py-2 hover:bg-opacity-30"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block py-2 hover:bg-opacity-30">
                Login
              </Link>
              <Link to="/register" className="block py-2 hover:bg-opacity-30">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
