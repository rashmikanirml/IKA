import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import apiClient from '../utils/api';
import { useAuthStore } from '../store';

const initialForm = {
  name: '',
  description: '',
  category: 'precious',
  price: '',
  originalPrice: '',
  weight: '',
  color: '',
  clarity: '',
  stock: '1',
  certificateNumber: '',
  origin: '',
  treatmentInfo: '',
  imagesText: '',
};

function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function SellerDashboard() {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [gems, setGems] = useState([]);

  const loadGems = async () => {
    setLoading(true);

    try {
      const { data } = await apiClient.get('/gems?limit=100');
      const owned = (data?.gems || []).filter((gem) => gem.sellerId === user?.id);
      setGems(owned);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load your gems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGems();
  }, []);

  const imagePreview = useMemo(() => {
    return formData.imagesText
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4);
  }, [formData.imagesText]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const images = formData.imagesText
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean);

      if (images.length === 0) {
        toast.error('Add at least one image URL');
        return;
      }

      await apiClient.post('/gems', {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        weight: Number(formData.weight),
        color: formData.color,
        clarity: formData.clarity,
        stock: Number(formData.stock),
        certificateNumber: formData.certificateNumber,
        origin: formData.origin,
        treatmentInfo: formData.treatmentInfo,
        images,
      });

      toast.success('Gem added to marketplace');
      setFormData(initialForm);
      await loadGems();
    } catch (error) {
      const apiError = error.response?.data;

      if (Array.isArray(apiError?.errors) && apiError.errors.length > 0) {
        toast.error(apiError.errors[0]?.msg || 'Please review the form');
      } else {
        toast.error(apiError?.error || 'Could not add gem');
      }
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'seller' && user?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Seller Dashboard</h1>
        <p className="mt-4 text-gray-600">You need seller access to add gems to the marketplace.</p>
        <Link to="/profile" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700">
          Apply for seller access
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Seller tools</p>
        <h1 className="text-4xl font-bold text-gray-900">Seller Dashboard</h1>
        <p className="mt-3 text-gray-600">Create new marketplace listings with one or more image URLs.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/new-designs" className="rounded-full bg-primary px-5 py-3 font-semibold text-white hover:bg-purple-700">
            Open image scan and generate designs
          </Link>
          <Link to="/design-studio" className="rounded-full border border-gray-200 px-5 py-3 font-semibold text-gray-900 hover:bg-gray-50">
            Open legacy design studio
          </Link>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900">Add a new gem</h2>
          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">Gem name</label>
              <input name="name" value={formData.name} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary">
                <option value="precious">Precious</option>
                <option value="semi-precious">Semi-precious</option>
                <option value="synthetic">Synthetic</option>
                <option value="organic">Organic</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Price</label>
              <input type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Original price</label>
              <input type="number" step="0.01" name="originalPrice" value={formData.originalPrice} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Weight (carats)</label>
              <input type="number" step="0.01" name="weight" value={formData.weight} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Stock</label>
              <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Color</label>
              <input name="color" value={formData.color} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Clarity</label>
              <input name="clarity" value={formData.clarity} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Certificate number</label>
              <input name="certificateNumber" value={formData.certificateNumber} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Origin</label>
              <input name="origin" value={formData.origin} onChange={handleChange} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">Treatment info</label>
              <textarea name="treatmentInfo" value={formData.treatmentInfo} onChange={handleChange} rows="3" className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary" />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">Image URLs</label>
              <textarea
                name="imagesText"
                value={formData.imagesText}
                onChange={handleChange}
                rows="4"
                placeholder="Paste one image URL per line or separate them with commas"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
              <p className="mt-2 text-sm text-gray-500">These are stored as image links for the gem listing.</p>
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button type="submit" disabled={saving} className="rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60">
                {saving ? 'Publishing...' : 'Publish gem'}
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-900">Image preview</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {imagePreview.length > 0 ? (
                imagePreview.map((imageUrl) => (
                  <img key={imageUrl} src={imageUrl} alt="Preview" className="h-32 w-full rounded-2xl object-cover" />
                ))
              ) : (
                <div className="col-span-2 rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
                  Add image URLs to preview them here.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-900">Your listings</h2>
            {loading ? (
              <p className="mt-4 text-sm text-gray-500">Loading your gems...</p>
            ) : gems.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">You have not added any gems yet.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {gems.map((gem) => (
                  <div key={gem.id} className="flex gap-4 rounded-2xl border border-gray-100 p-4">
                    <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gray-100">
                      {gem.images?.[0] ? (
                        <img src={gem.images[0]} alt={gem.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-2xl">💎</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">{gem.name}</h3>
                      <p className="truncate text-sm text-gray-500">{gem.description}</p>
                      <p className="mt-2 text-sm font-semibold text-primary">{formatMoney(gem.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
