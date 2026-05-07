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

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function GemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gem, setGem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  
  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    fetchGem();
    fetchReviews();
  }, [id]);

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

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const { data } = await apiClient.get(`/reviews/gem/${id}`);
      setReviews(data.reviews || []);
      setAverageRating(parseFloat(data.averageRating) || 0);
    } catch (error) {
      console.error('Failed to load reviews');
    } finally {
      setReviewsLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const { data } = await apiClient.get(`/wishlist/check/${id}`);
      setInWishlist(data.inWishlist);
    } catch (error) {
      // Ignore errors (user might not be logged in)
    }
  };

  const toggleWishlist = async () => {
    try {
      if (inWishlist) {
        await apiClient.delete(`/wishlist/${id}`);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await apiClient.post('/wishlist', { gemId: id });
        setInWishlist(true);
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

  const handleAddToCart = async () => {
    setAddingToCart(true);
    try {
      await apiClient.post('/cart', { gemId: id, quantity });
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

  const handleSubmitReview = async () => {
    if (!reviewForm.title || !reviewForm.comment) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmittingReview(true);
    try {
      await apiClient.post('/reviews', {
        gemId: id,
        ...reviewForm,
      });
      toast.success('Review submitted successfully');
      setReviewForm({ rating: 5, title: '', comment: '' });
      setShowReviewForm(false);
      fetchReviews();
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login');
        return;
      }
      toast.error(error.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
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
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{gem.name}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="text-yellow-500">⭐ {averageRating.toFixed(1)}</span>
                <span>•</span>
                <span>{reviews.length} reviews</span>
              </div>
            </div>
            <button
              onClick={toggleWishlist}
              className="text-3xl transition hover:scale-110"
            >
              {inWishlist ? '❤️' : '🤍'}
            </button>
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

      {/* Reviews Section */}
      <div className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            {showReviewForm ? 'Cancel' : 'Write a Review'}
          </button>
        </div>

        {/* Review Form */}
        {showReviewForm && (
          <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Share your experience</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>{num} Star{num !== 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Title</label>
                <input
                  type="text"
                  placeholder="e.g., Beautiful gem, great quality"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Review</label>
                <textarea
                  placeholder="Share your thoughts about this gem"
                  rows="4"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview}
                className="w-full rounded-full bg-primary px-4 py-2 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        )}

        {/* Reviews List */}
        {reviewsLoading ? (
          <div className="text-center text-gray-600">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-white p-8 text-center text-gray-600">
            No reviews yet. Be the first to review this gem!
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{review.User?.username || 'Anonymous'}</p>
                    <p className="text-sm text-gray-600">{formatDate(review.createdAt)}</p>
                  </div>
                  <div className="text-lg">
                    {'⭐'.repeat(review.rating)}
                  </div>
                </div>
                <h4 className="font-semibold text-gray-900 mb-1">{review.title}</h4>
                <p className="text-gray-600 text-sm">{review.comment}</p>
                {review.isVerifiedPurchase && (
                  <p className="mt-2 text-xs text-green-600">✓ Verified Purchase</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
