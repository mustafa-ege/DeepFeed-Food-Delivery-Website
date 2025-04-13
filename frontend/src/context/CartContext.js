import React, { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [customerId, setCustomerId] = useState(null);

    // Fetch customer by username
    const fetchCustomerByUsername = async () => {
        try {
            // First check localStorage
            const storedCustomerId = localStorage.getItem("customerId");
            if (storedCustomerId) {
                setCustomerId(parseInt(storedCustomerId));
                return parseInt(storedCustomerId);
            }

            // If not in localStorage, fetch from API
            const username = "admin"; // hardcoded for demo
            const res = await fetch(`/api/customers/by-username/${username}`);
            if (!res.ok) {
                throw new Error("Could not find customer by username.");
            }
            const customer = await res.json();
            setCustomerId(customer.id);
            localStorage.setItem("customerId", customer.id);
            return customer.id;
        } catch (err) {
            console.error("Error loading customer:", err);
            setError("Customer not found.");
            return null;
        }
    };

    const fetchCart = async (custId) => {
        setLoading(true);
        setError(null);
        try {
            // Use provided ID, context ID, or fetch a new one
            let id = custId || customerId;
            if (!id) {
                id = await fetchCustomerByUsername();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            const response = await fetch(`/api/cart/${id}`);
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

    const addToCart = async (custId, menuItemId, quantity, specialInstructions) => {
        setLoading(true);
        setError(null);

        try {
            // Use provided ID, context ID, or fetch a new one
            let id = custId || customerId;
            if (!id) {
                id = await fetchCustomerByUsername();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            const formData = new URLSearchParams();
            formData.append("customerId", id);
            formData.append("menuItemId", menuItemId);
            formData.append("quantity", quantity);
            if (specialInstructions) {
                formData.append("specialInstructions", specialInstructions);
            }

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

            await fetchCart(id);
        } catch (err) {
            console.error('Error adding to cart:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (custId, menuItemId, quantity) => {
        setLoading(true);
        setError(null);
        try {
            // Use provided ID, context ID, or fetch a new one
            let id = custId || customerId;
            if (!id) {
                id = await fetchCustomerByUsername();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            // Matches the backend endpoint /api/cart/update
            const response = await fetch(`/api/cart/update?customerId=${id}&menuItemId=${menuItemId}&quantity=${quantity}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to update cart item quantity');
            }

            await fetchCart(id);
        } catch (err) {
            console.error('Error updating quantity:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const removeItem = async (custId, menuItemId) => {
        setLoading(true);
        setError(null);
        try {
            // Use provided ID, context ID, or fetch a new one
            let id = custId || customerId;
            if (!id) {
                id = await fetchCustomerByUsername();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            // Matches the backend endpoint /api/cart/remove
            const response = await fetch(`/api/cart/remove?customerId=${id}&menuItemId=${menuItemId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to remove item from cart');
            }

            await fetchCart(id);
        } catch (err) {
            console.error('Error removing item:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const clearCart = async (custId) => {
        setLoading(true);
        setError(null);
        try {
            // Use provided ID, context ID, or fetch a new one
            let id = custId || customerId;
            if (!id) {
                id = await fetchCustomerByUsername();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            // Matches the backend endpoint /api/cart/clear/{customerId}
            const response = await fetch(`/api/cart/clear/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to clear cart');
            }

            await fetchCart(id);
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

    // Load customer and initial cart on mount
    useEffect(() => {
        const initializeCart = async () => {
            const id = await fetchCustomerByUsername();
            if (id) {
                fetchCart(id);
            }
        };

        initializeCart();
    }, []);

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                error,
                customerId,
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