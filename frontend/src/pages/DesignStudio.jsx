import { useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '../utils/api';
import { useNavigate } from 'react-router-dom';

export default function DesignStudio() {
  const [stoneFile, setStoneFile] = useState(null);
  const [details, setDetails] = useState({ name: '', description: '', price: '', weight: '', category: '' });
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [stonePreview, setStonePreview] = useState(null);
  const navigate = useNavigate();

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f) {
      setStoneFile(f);
      setStonePreview(URL.createObjectURL(f));
    }
  };

  const suggest = async () => {
    if (!stoneFile) return toast.error('Please select an uncut stone image');
    setLoading(true);
    const fd = new FormData();
    fd.append('stoneImage', stoneFile);

    try {
      // Prefer server-side AI generation endpoint which falls back if not configured
      const { data } = await apiClient.post('/designs/generate', fd);
      setSuggestions(data.suggestions || []);
      toast.success('Design suggestions generated');
    } catch (err) {
      // fallback to old suggest endpoint if present or show error
      try {
        const { data } = await apiClient.post('/designs/suggest', fd);
        setSuggestions(data.suggestions || []);
        toast.success('Design suggestions generated (fallback)');
      } catch (e) {
        toast.error(err.response?.data?.error || 'Could not generate suggestions');
      }
    } finally {
      setLoading(false);
    }
  };

  const publish = async (design) => {
    setLoading(true);
    try {
      const { data } = await apiClient.post('/designs/publish', {
        designId: design.id,
        previewUrl: design.previewUrl,
        name: details.name || design.title,
        description: details.description || design.description,
        price: details.price || design.estimatedPrice,
        weight: details.weight || 0,
        category: details.category || 'uncategorized',
      });
      toast.success('Design published to marketplace');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not publish design');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-4">Design Studio — Upload uncut stone</h1>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Uncut stone image</label>
            <input type="file" accept="image/*" onChange={handleFile} />
            {stonePreview && <img src={stonePreview} alt="stone" className="mt-3 max-h-48 rounded" />}
          </div>

          <div className="grid gap-2">
            <input value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} placeholder="Design / Gem name" className="w-full rounded border px-3 py-2" />
            <input value={details.price} onChange={(e) => setDetails({ ...details, price: e.target.value })} placeholder="Price" className="w-full rounded border px-3 py-2" />
            <input value={details.weight} onChange={(e) => setDetails({ ...details, weight: e.target.value })} placeholder="Weight" className="w-full rounded border px-3 py-2" />
            <input value={details.category} onChange={(e) => setDetails({ ...details, category: e.target.value })} placeholder="Category" className="w-full rounded border px-3 py-2" />
            <textarea value={details.description} onChange={(e) => setDetails({ ...details, description: e.target.value })} placeholder="Description" className="w-full rounded border px-3 py-2" rows="3" />
          </div>

          <div className="flex gap-3">
            <button onClick={suggest} className="rounded bg-primary px-4 py-2 text-white" disabled={loading}>{loading ? 'Working...' : 'Suggest designs'}</button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold">Suggestions</h3>
          <div className="mt-3 grid gap-3">
            {suggestions.length === 0 && <div className="text-sm text-gray-500">No suggestions yet</div>}
            {suggestions.map((s) => (
              <div key={s.id} className="rounded border p-3">
                <img src={s.previewUrl} alt={s.title} className="max-h-40 w-full object-contain" />
                <div className="mt-2 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{s.title}</div>
                    <div className="text-sm text-gray-600">{s.description}</div>
                    <div className="text-sm text-gray-900 font-medium">Estimate ${s.estimatedPrice}</div>
                  </div>
                  <div>
                    <button onClick={() => publish(s)} className="rounded bg-secondary px-3 py-1 text-white">Publish</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
