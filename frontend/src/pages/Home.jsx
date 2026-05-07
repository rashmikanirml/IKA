import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import apiClient from '../utils/api';

function formatMoney(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function Home() {
  const [gems, setGems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const navigate = useNavigate();

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    fetchGems();
  }, [search, category, minPrice, maxPrice]);

  const fetchGems = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('limit', '12');
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const { data } = await apiClient.get(`/gems?${params.toString()}`);
      setGems(data?.gems || []);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to fetch gems');
      setGems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (gemId) => {
    setAddingId(gemId);
    try {
      await apiClient.post('/cart', { gemId, quantity: 1 });
      toast.success('Added to cart');
      navigate('/cart');
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Please log in to add items to your cart');
        navigate('/login');
        return;
      }
      toast.error(error.response?.data?.error || 'Could not add item to cart');
    } finally {
      setAddingId(null);
    }
  };

  const toggleWishlist = async (gemId, e) => {
    e.preventDefault();
    try {
      const isInWishlist = wishlistIds.has(gemId);
      if (isInWishlist) {
        await apiClient.delete(`/wishlist/${gemId}`);
        const newWishlist = new Set(wishlistIds);
        newWishlist.delete(gemId);
        setWishlistIds(newWishlist);
        toast.success('Removed from wishlist');
      } else {
        await apiClient.post('/wishlist', { gemId });
        setWishlistIds(new Set(wishlistIds).add(gemId));
        toast.success('Added to wishlist');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login');
        return;
      }
      toast.error(error.response?.data?.error || 'Failed to update wishlist');
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-600">Loading gems...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">IKA Gem Marketplace</p>
        <h1 className="mt-3 text-4xl font-bold text-gray-900 md:text-5xl">Discover premium gems from around the world</h1>
        <p className="mt-4 text-lg text-gray-600">Browse curated stones, inspect the details, and add them to your cart in one step.</p>
      </div>

      {/* Filters */}
      <div className="mb-8 bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Search & Filter</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Search gems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            <option value="Diamond">Diamond</option>
            <option value="Sapphire">Sapphire</option>
            <option value="Ruby">Ruby</option>
            <option value="Emerald">Emerald</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="number"
            placeholder="Min Price ($)"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Max Price ($)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            onClick={() => {
              setSearch('');
              setCategory('');
              setMinPrice('');
              setMaxPrice('');
            }}
            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold hover:bg-gray-300"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {gems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-12 text-center text-gray-600 shadow-sm">
          No gems match your search. Try adjusting your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {gems.map((gem) => (
            <article
              key={gem.id}
              className="group overflow-hidden rounded-3xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl relative"
            >
              {/* Wishlist Heart */}
              <button
                onClick={(e) => toggleWishlist(gem.id, e)}
                className="absolute top-4 right-4 z-10 text-2xl transition hover:scale-110"
              >
                {wishlistIds.has(gem.id) ? '❤️' : '🤍'}
              </button>

              <Link to={`/gem/${gem.id}`} className="block">
                <div className="flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-white to-secondary/10 text-6xl">
                  {gem.images?.[0] ? (
                    <img src={gem.images[0]} alt={gem.name} className="h-full w-full object-cover" />
                  ) : (
                    '💎'
                  )}
                </div>
                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-semibold text-gray-900">{gem.name}</h3>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gray-600">
                      {gem.category}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">{gem.description}</p>
                  <p className="mt-4 text-lg font-bold text-primary">{formatMoney(gem.price)}</p>
                  <p className="mt-1 text-sm text-gray-500">Stock: {gem.stock ?? 'N/A'}</p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => handleAddToCart(gem.id)}
                disabled={addingId === gem.id}
                className="mt-4 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {addingId === gem.id ? 'Adding...' : 'Add to cart'}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
