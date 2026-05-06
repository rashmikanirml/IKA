import { useParams } from 'react-router-dom';
import { useState } from 'react';

export default function GemDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);

  const gem = {
    id,
    name: 'Ruby',
    price: 999,
    image: '💎',
    description: 'A beautiful precious gemstone with exceptional clarity and color.',
    seller: 'GemMaster Inc.',
    rating: 4.8,
    reviews: 124,
  };

  const handleAddToCart = () => {
    console.log(`Added ${quantity} of ${gem.name} to cart`);
    // TODO: Implement cart logic
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="text-center">
          <div className="text-8xl mb-4">{gem.image}</div>
        </div>

        <div>
          <h1 className="text-4xl font-bold mb-2">{gem.name}</h1>
          <div className="flex items-center mb-4">
            <span className="text-yellow-400">⭐ {gem.rating}</span>
            <span className="text-gray-600 ml-2">({gem.reviews} reviews)</span>
          </div>

          <p className="text-3xl font-bold text-primary mb-4">${gem.price}</p>
          <p className="text-gray-600 mb-6">{gem.description}</p>

          <div className="bg-gray-100 p-4 rounded-lg mb-6">
            <p className="text-sm text-gray-600">Seller: <strong>{gem.seller}</strong></p>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <label className="font-semibold">Quantity:</label>
            <input 
              type="number" 
              min="1" 
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="border rounded px-3 py-2 w-20"
            />
          </div>

          <button 
            onClick={handleAddToCart}
            className="w-full bg-primary text-white py-3 rounded-lg font-bold text-lg hover:bg-purple-700 transition"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
