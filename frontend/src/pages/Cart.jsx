import { useEffect, useMemo, useState } from 'react';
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

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [gemsById, setGemsById] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    setLoading(true);

    try {
      const { data } = await apiClient.get('/cart');
      const items = data?.items || [];

      setCart(data);

      const gemRequests = await Promise.all(
        items.map(async (item) => {
          try {
            const gemResponse = await apiClient.get(`/gems/${item.gemId}`);
            return [item.gemId, gemResponse.data];
          } catch {
            return [item.gemId, null];
          }
        })
      );

      setGemsById(Object.fromEntries(gemRequests));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const cartItems = cart?.items || [];

  const totals = useMemo(() => {
    return cartItems.reduce(
      (accumulator, item) => {
        const gem = gemsById[item.gemId];
        const price = Number(gem?.price || 0);
        const quantity = Number(item.quantity || 1);
        accumulator.itemCount += quantity;
        accumulator.subtotal += price * quantity;
        return accumulator;
      },
      { itemCount: 0, subtotal: 0 }
    );
  }, [cartItems, gemsById]);

  const updateQuantity = async (gemId, quantity) => {
    if (quantity < 1) return;

    setSavingId(gemId);
    try {
      await apiClient.put(`/cart/${gemId}`, { quantity });
      await fetchCart();
      toast.success('Cart updated');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not update cart');
    } finally {
      setSavingId(null);
    }
  };

  const removeItem = async (gemId) => {
    setSavingId(gemId);
    try {
      await apiClient.delete(`/cart/${gemId}`);
      await fetchCart();
      toast.success('Item removed');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not remove item');
    } finally {
      setSavingId(null);
    }
  };

  const clearCart = async () => {
    try {
      await apiClient.delete('/cart');
      await fetchCart();
      toast.success('Cart cleared');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not clear cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-gray-600">
        Loading cart...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between gap-4 mb-10">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Shopping</p>
          <h1 className="text-4xl font-bold text-gray-900">Your Cart</h1>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-400 hover:bg-gray-50"
          >
            Clear cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900">Your cart is empty</h2>
          <p className="mt-3 text-gray-600">Add gems from the home page to start building your order.</p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700"
          >
            Browse gems
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            {cartItems.map((item) => {
              const gem = gemsById[item.gemId];
              const quantity = Number(item.quantity || 1);
              const price = Number(gem?.price || 0);
              const lineTotal = price * quantity;

              return (
                <div key={item.gemId} className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 text-3xl">
                        {gem?.images?.[0] ? '💎' : '💠'}
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          {gem?.name || 'Gem no longer available'}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                          {gem?.category || 'Unknown category'}
                        </p>
                        <p className="mt-2 text-sm font-medium text-gray-700">
                          Unit price: {formatMoney(price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center rounded-full border border-gray-200 bg-gray-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.gemId, quantity - 1)}
                          disabled={savingId === item.gemId || quantity <= 1}
                          className="px-4 py-2 text-lg font-semibold text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="min-w-12 px-3 text-center text-sm font-semibold text-gray-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.gemId, quantity + 1)}
                          disabled={savingId === item.gemId}
                          className="px-4 py-2 text-lg font-semibold text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.gemId)}
                        disabled={savingId === item.gemId}
                        className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 text-sm text-gray-600">
                    <span>Line total</span>
                    <span className="font-semibold text-gray-900">{formatMoney(lineTotal)}</span>
                  </div>

                  {!gem && (
                    <p className="mt-3 text-sm text-amber-600">This gem is no longer available, but you can still remove it from your cart.</p>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="h-fit rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">Order summary</h2>
            <div className="mt-6 space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-between">
                <span>Items</span>
                <span className="font-semibold text-gray-900">{totals.itemCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">{formatMoney(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-base">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-lg font-bold text-primary">{formatMoney(totals.subtotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 w-full rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-purple-700"
            >
              Proceed to checkout
            </button>

            <Link
              to="/"
              className="mt-3 block text-center text-sm font-semibold text-primary hover:underline"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
