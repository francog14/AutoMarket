import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const STORAGE_KEY = 'carrito';

const loadCart = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = (id, name, price, image = '', details = {}) => {
    setItems(previous => {
      const index = previous.findIndex(item => item.id === id);
      if (index >= 0) {
        return previous.map((item, itemIndex) =>
          itemIndex === index ? { ...item, qty: item.qty + 1 } : item
        );
      }

      return [...previous, {
        id,
        name,
        price: Number(price) || 0,
        image,
        details,
        qty: 1,
      }];
    });
  };

  const inc = id => setItems(previous => previous.map(item =>
    item.id === id ? { ...item, qty: item.qty + 1 } : item
  ));

  const dec = id => setItems(previous => previous.flatMap(item => {
    if (item.id !== id) return [item];
    return item.qty > 1 ? [{ ...item, qty: item.qty - 1 }] : [];
  }));

  const remove = id => setItems(previous => previous.filter(item => item.id !== id));
  const removeAt = index => setItems(previous => previous.filter((_, itemIndex) => itemIndex !== index));
  const clear = () => setItems([]);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + Number(item.price) * item.qty, 0),
    [items]
  );

  const count = useMemo(
    () => items.reduce((total, item) => total + item.qty, 0),
    [items]
  );

  const value = useMemo(() => ({
    items,
    add,
    inc,
    dec,
    remove,
    removeAt,
    clear,
    subtotal,
    count,
  }), [items, subtotal, count]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
