import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Home() {
  const [gems, setGems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGems = async () => {
      try {
        // TODO: Replace with actual API call
        setGems([
          { id: 1, name: 'Ruby', price: 999, image: '💎', category: 'precious' },
          { id: 2, name: 'Sapphire', price: 899, image: '💙', category: 'precious' },
          { id: 3, name: 'Emerald', price: 799, image: '💚', category: 'precious' },
          { id: 4, name: 'Diamond', price: 4999, image: '💠', category: 'precious' },
        ]);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch gems:', error);
        setLoading(false);
      }
    };

    fetchGems();
  }, []);

  if (loading) return <div className="text-center py-12">Loading gems...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to IKA</h1>
        <p className="text-xl text-gray-600">Discover premium gems from around the world</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {gems.map(gem => (
          <Link 
            key={gem.id}
            to={`/gem/${gem.id}`}
            className="bg-white rounded-lg shadow-md hover:shadow-xl transition p-4"
          >
            <div className="text-6xl text-center mb-4">{gem.image}</div>
            <h3 className="text-xl font-semibold text-center">{gem.name}</h3>
            <p className="text-center text-primary font-bold mt-2">${gem.price}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
