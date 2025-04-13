import React, { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const fetchCart = async (customerId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`/api/cart/${customerId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch cart data');
            }
            const data = await response.json();
            setCart(data);
        } catch (err) {
            console.error('Error fetching cart:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (customerId, menuItemId, quantity, specialInstructions) => {
        setLoading(true);
        setError(null);

        const formData = new URLSearchParams();
        formData.append("customerId", customerId);
        formData.append("menuItemId", menuItemId);
        formData.append("quantity", quantity);
        formData.append("specialInstructions", specialInstructions);

        try {
            const response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData,
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(errText || 'Failed to add item to cart');
            }

            await fetchCart(customerId);
        } catch (err) {
            console.error('Error adding to cart:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    const updateQuantity = async (customerId, menuItemId, quantity) => {
        setLoading(true);
        setError(null);
        try {
            const cartItemId = cart?.cartItems?.find(
                (item) => item.menu_item_id === menuItemId
            )?.id;

            if (!cartItemId) {
                throw new Error('Cart item not found');
            }

            const response = await fetch(`/api/cart/items/${cartItemId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ quantity }),
            });

            if (!response.ok) {
                throw new Error('Failed to update cart item quantity');
            }

            await fetchCart(customerId);
        } catch (err) {
            console.error('Error updating quantity:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const removeItem = async (customerId, menuItemId) => {
        setLoading(true);
        setError(null);
        try {
            const cartItemId = cart?.cartItems?.find(
                (item) => item.menu_item_id === menuItemId
            )?.id;

            if (!cartItemId) {
                throw new Error('Cart item not found');
            }

            const response = await fetch(`/api/cart/items/${cartItemId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to remove item from cart');
            }

            await fetchCart(customerId);
        } catch (err) {
            console.error('Error removing item:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const clearCart = async (customerId) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`/api/cart/${customerId}/clear`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to clear cart');
            }

            await fetchCart(customerId);
        } catch (err) {
            console.error('Error clearing cart:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleCart = () => {
        setIsCartOpen(!isCartOpen);
    };

    const openCart = () => {
        setIsCartOpen(true);
    };

    const closeCart = () => {
        setIsCartOpen(false);
    };

    // Load initial cart (customerId = 1 for now)
    useEffect(() => {
        fetchCart(1);
    }, []);

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                error,
                fetchCart,
                addToCart,
                updateQuantity,
                removeItem,
                clearCart,
                isCartOpen,
                toggleCart,
                openCart,
                closeCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export default CartContext;
