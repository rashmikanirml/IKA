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

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await apiClient.get('/wishlist');
      setWishlistItems(data || []);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login');
        return;
      }
      toast.error(error.response?.data?.error || 'Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (gemId) => {
    try {
      await apiClient.delete(`/wishlist/${gemId}`);
      setWishlistItems(wishlistItems.filter((item) => item.gemId !== gemId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to remove from wishlist');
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
        navigate('/login');
        return;
      }
      toast.error(error.response?.data?.error || 'Could not add item to cart');
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-600">Loading wishlist...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-600 mb-4">Your wishlist is empty</p>
          <Link to="/" className="text-primary font-semibold hover:underline">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {wishlistItems.map((item) => {
            const gem = item.Gem;
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-3xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Link to={`/gem/${gem.id}`} className="block">
                  <div className="flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-white to-secondary/10 text-6xl">
                    {gem.images?.[0] ? (
                      <img src={gem.images[0]} alt={gem.name} className="h-full w-full object-cover" />
                    ) : (
                      '💎'
                    )}
                  </div>
                  <div className="mt-4">
                    <h3 className="text-xl font-semibold text-gray-900">{gem.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">{gem.description}</p>
                    <p className="mt-4 text-lg font-bold text-primary">{formatMoney(gem.price)}</p>
                  </div>
                </Link>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(gem.id)}
                    disabled={addingId === gem.id}
                    className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
                  >
                    {addingId === gem.id ? 'Adding...' : 'Add to cart'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(gem.id)}
                    className="rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
