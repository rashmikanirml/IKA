import { create } from 'zustand';

export const useAuthStore = create((set) => {
  // Load from localStorage on initialization
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

  return {
    user: user,
    token: token,
    login: (user, token) => {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token });
    },
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, token: null });
    },
  };
});

export const useCartStore = create((set) => {
  // Load from localStorage on initialization
  const savedItems = localStorage.getItem('cartItems') ? JSON.parse(localStorage.getItem('cartItems')) : [];

  return {
    items: savedItems,
    addItem: (item) =>
      set((state) => {
        const items = [...state.items, item];
        localStorage.setItem('cartItems', JSON.stringify(items));
        return { items };
      }),
    removeItem: (id) =>
      set((state) => {
        const items = state.items.filter((item) => item.id !== id);
        localStorage.setItem('cartItems', JSON.stringify(items));
        return { items };
      }),
    updateItem: (id, quantity) =>
      set((state) => {
        const items = state.items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        );
        localStorage.setItem('cartItems', JSON.stringify(items));
        return { items };
      }),
    clearCart: () => {
      localStorage.removeItem('cartItems');
      set({ items: [] });
    },
  };
});
