import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          ✨ IKA
        </Link>
        
        <div className="hidden md:flex gap-6">
          <Link to="/" className="hover:opacity-80 transition">Home</Link>
          <Link to="/cart" className="hover:opacity-80 transition">Cart</Link>
          <Link to="/profile" className="hover:opacity-80 transition">Profile</Link>
          <Link to="/seller" className="hover:opacity-80 transition">Sell</Link>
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
          <Link to="/" className="block py-2 hover:bg-opacity-30">Home</Link>
          <Link to="/cart" className="block py-2 hover:bg-opacity-30">Cart</Link>
          <Link to="/profile" className="block py-2 hover:bg-opacity-30">Profile</Link>
          <Link to="/seller" className="block py-2 hover:bg-opacity-30">Sell</Link>
        </div>
      )}
    </header>
  );
}
