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
  const [progress, setProgress] = useState(0);
  const [placeholderCount] = useState(3);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'carousel'
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [draggedId, setDraggedId] = useState(null);
  const [comparisonIds, setComparisonIds] = useState(null); // [id1, id2] or null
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
    setProgress(0);
    // show placeholder suggestions with spinners
    setSuggestions(Array.from({ length: placeholderCount }).map((_, i) => ({ id: `placeholder-${i}`, loading: true })));
    // simulated progress updater
    let mounted = true;
    const interval = setInterval(() => {
      if (!mounted) return;
      setProgress((p) => Math.min(98, p + Math.floor(Math.random() * 10) + 2));
    }, 600);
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
      setProgress(100);
      // finish progress and clear interval
      setTimeout(() => setProgress(0), 600);
      mounted = false;
      clearInterval(interval);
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

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;
    
    const draggedIdx = suggestions.findIndex((s) => s.id === draggedId);
    const targetIdx = suggestions.findIndex((s) => s.id === targetId);
    
    const newSuggestions = [...suggestions];
    [newSuggestions[draggedIdx], newSuggestions[targetIdx]] = [newSuggestions[targetIdx], newSuggestions[draggedIdx]];
    setSuggestions(newSuggestions);
    setDraggedId(null);
    toast.success('Design reordered');
  };

  const handleDragEnd = () => {
    setDraggedId(null);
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
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Suggestions</h3>
            {suggestions.length > 0 && !loading && (
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode(viewMode === 'grid' ? 'carousel' : 'grid')}
                  className="px-2 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300"
                >
                  {viewMode === 'grid' ? '🎠 Carousel' : '🔲 Grid'}
                </button>
              </div>
            )}
          </div>
          {loading ? (
            <div className="mt-2">
              <div className="mb-1 text-sm text-gray-600">Generating designs — {progress}%</div>
              <div className="w-full h-2 rounded bg-gray-200">
                <div className="h-2 rounded bg-primary" style={{ width: progress + '%' }}></div>
              </div>
            </div>
          ) : null}
          {suggestions.length === 0 && !loading && <div className="mt-3 text-sm text-gray-500">No suggestions yet</div>}
          
          {viewMode === 'grid' ? (
            <div className="mt-3 grid gap-3">
              {suggestions.map((s) => (
                <div
                  key={s.id}
                  draggable={!s.loading}
                  onDragStart={(e) => handleDragStart(e, s.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, s.id)}
                  onDragEnd={handleDragEnd}
                  className={`rounded border p-3 cursor-move transition ${
                    draggedId === s.id ? 'opacity-50 bg-gray-50' : ''
                  }`}
                >
                  {s.loading ? (
                    <div className="flex flex-col items-center justify-center py-6">
                      <div className="mb-3 h-40 w-full flex items-center justify-center">
                        <svg className="h-12 w-12 animate-spin text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                        </svg>
                      </div>
                      <div className="text-sm text-gray-600">Generating design...</div>
                    </div>
                  ) : (
                    <>
                      <img src={s.previewUrl} alt={s.title} className="max-h-40 w-full object-contain" />
                      <div className="mt-2">
                        <div className="font-semibold text-sm">{s.title}</div>
                        <div className="text-xs text-gray-600">{s.description}</div>
                        <div className="text-xs text-gray-900 font-medium mt-1">Estimate ${s.estimatedPrice}</div>
                      </div>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => publish(s)} className="flex-1 rounded bg-secondary px-2 py-1 text-xs text-white">Publish</button>
                        {suggestions.filter(x => !x.loading).length >= 2 && !comparisonIds && (
                          <button
                            onClick={() => setComparisonIds([s.id, suggestions.find((x) => x.id !== s.id && !x.loading)?.id].filter(Boolean))}
                            className="flex-1 rounded bg-blue-500 px-2 py-1 text-xs text-white"
                          >
                            Compare
                          </button>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">≡ Drag to reorder</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 border rounded p-4">
              {suggestions.length > 0 && !suggestions[carouselIndex]?.loading ? (
                <>
                  <img src={suggestions[carouselIndex].previewUrl} alt={suggestions[carouselIndex].title} className="max-h-64 w-full object-contain" />
                  <div className="mt-3">
                    <div className="font-semibold">{suggestions[carouselIndex].title}</div>
                    <div className="text-sm text-gray-600">{suggestions[carouselIndex].description}</div>
                    <div className="text-sm text-gray-900 font-medium mt-2">Estimate ${suggestions[carouselIndex].estimatedPrice}</div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <button
                      onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
                      disabled={carouselIndex === 0}
                      className="rounded bg-gray-300 px-3 py-2 text-sm disabled:opacity-50"
                    >
                      ← Prev
                    </button>
                    <div className="text-sm text-gray-600">{carouselIndex + 1} / {suggestions.length}</div>
                    <button
                      onClick={() => setCarouselIndex(Math.min(suggestions.length - 1, carouselIndex + 1))}
                      disabled={carouselIndex === suggestions.length - 1}
                      className="rounded bg-gray-300 px-3 py-2 text-sm disabled:opacity-50"
                    >
                      Next →
                    </button>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => publish(suggestions[carouselIndex])} className="flex-1 rounded bg-secondary px-3 py-2 text-white">Publish</button>
                  </div>
                </>
              ) : (
                <div className="text-center text-gray-500">Loading...</div>
              )}
            </div>
          )}
        </div>
      </div>

      {comparisonIds && suggestions.length >= 2 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-bold">Compare Designs</h2>
              <button onClick={() => setComparisonIds(null)} className="text-2xl font-bold">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-4 p-4">
              {comparisonIds.map((id) => {
                const s = suggestions.find((x) => x.id === id);
                return s ? (
                  <div key={id} className="border rounded p-3">
                    <img src={s.previewUrl} alt={s.title} className="max-h-48 w-full object-contain" />
                    <div className="mt-2">
                      <div className="font-semibold">{s.title}</div>
                      <div className="text-sm text-gray-600">{s.description}</div>
                      <div className="text-sm text-gray-900 font-medium mt-1">Estimate ${s.estimatedPrice}</div>
                    </div>
                    <button onClick={() => { publish(s); setComparisonIds(null); }} className="mt-2 w-full rounded bg-secondary px-3 py-1 text-white">Publish</button>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
