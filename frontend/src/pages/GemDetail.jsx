import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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

export default function GemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gem, setGem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchGem = async () => {
      setLoading(true);

      try {
        const { data } = await apiClient.get(`/gems/${id}`);
        setGem(data);
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to load gem');
      } finally {
        setLoading(false);
      }
    };

    fetchGem();
  }, [id]);

  const handleAddToCart = async () => {
    setAddingToCart(true);

    try {
      await apiClient.post('/cart', {
        gemId: id,
        quantity,
      });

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
      setAddingToCart(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-600">Loading gem details...</div>;
  }

  if (!gem) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Gem not found</h1>
        <p className="mt-3 text-gray-600">The item you requested may have been removed.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="flex items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-white to-secondary/10 p-10 text-center shadow-sm">
          <div>
            {gem.images?.[0] ? (
              <img src={gem.images[0]} alt={gem.name} className="max-h-[420px] w-full rounded-2xl object-cover" />
            ) : (
              <div className="text-8xl">💎</div>
            )}
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{gem.category}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{gem.name}</h1>
          <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
            <span className="text-yellow-500">⭐ {Number(gem.rating || 0).toFixed(1)}</span>
            <span>•</span>
            <span>{gem.reviews?.length || 0} reviews</span>
          </div>

          <p className="text-3xl font-bold text-primary mb-4">{formatMoney(gem.price)}</p>
          <p className="text-gray-600 mb-6">{gem.description}</p>

          <div className="bg-gray-50 p-4 rounded-2xl mb-6 border border-gray-100">
            <p className="text-sm text-gray-600">
              Seller: <strong>{gem.seller ? `${gem.seller.firstName} ${gem.seller.lastName}` : 'Unknown seller'}</strong>
            </p>
            <p className="mt-1 text-sm text-gray-600">Stock: <strong>{gem.stock ?? 'N/A'}</strong></p>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <label className="font-semibold">Quantity:</label>
            <input 
              type="number" 
              min="1" 
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))}
              className="border rounded-xl px-3 py-2 w-24"
            />
          </div>

          <button 
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="w-full bg-primary text-white py-3 rounded-full font-bold text-lg hover:bg-purple-700 transition disabled:opacity-60"
          >
            {addingToCart ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
