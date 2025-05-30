import React, { createContext, useState, useContext, useEffect } from 'react';
import { AuthContext } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cart, setCart] = useState([]); // always starts as an array
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const { currentUser } = useContext(AuthContext);

    // Effect to reset cart when user changes
    useEffect(() => {
        if (currentUser) {
            console.log('Current user changed in CartContext:', currentUser);
            // Clear any stored customerId when user changes
            setCustomerId(null);
            // Attempt to load the correct customer ID for this user
            getCurrentCustomerId().then(id => {
                console.log('Got customer ID:', id);
                if (id) {
                    fetchCart(id);
                }
            });
        } else {
            // Clear cart when logged out
            setCart(null);
            setCustomerId(null);
        }
    }, [currentUser]);

    // Fetch customer by user ID
    const fetchCustomerByUserId = async (userId) => {
        try {
            console.log('Fetching customer by user ID:', userId);
            // First check localStorage
            const storedCustomerId = localStorage.getItem(`customerId_${userId}`);
            if (storedCustomerId) {
                console.log('Using stored customer ID from localStorage:', storedCustomerId);
                setCustomerId(parseInt(storedCustomerId));
                return parseInt(storedCustomerId);
            }

            // If not in localStorage, fetch from API
            console.log('Fetching customer from API...');
            
            // The /by-user/{userId} endpoint automatically creates a customer if one doesn't exist
            const res = await fetch(`/api/customers/by-user/${userId}`);
            if (!res.ok) {
                throw new Error("Could not fetch or create customer for this user.");
            }
            
            const customer = await res.json();
            console.log('Customer data from API:', customer);
            
            if (customer && customer.id) {
                console.log('Successfully got customer ID:', customer.id);
                setCustomerId(customer.id);
                localStorage.setItem(`customerId_${userId}`, customer.id);
                return customer.id;
            } else {
                throw new Error("Invalid customer data received");
            }
        } catch (err) {
            console.error("Error loading/creating customer:", err);
            
            // Clear any stale customer ID from localStorage
            localStorage.removeItem(`customerId_${userId}`);
            
            // Try the register endpoint as a fallback
            try {
                console.log('Attempting to register customer via POST...');
                const registerRes = await fetch(`/api/customers/register?userId=${userId}&address=`, {
                    method: 'POST'
                });
                
                if (!registerRes.ok) {
                    throw new Error("Failed to register customer");
                }
                
                const newCustomer = await registerRes.json();
                console.log('Successfully registered new customer:', newCustomer);
                
                if (newCustomer && newCustomer.id) {
                    setCustomerId(newCustomer.id);
                    localStorage.setItem(`customerId_${userId}`, newCustomer.id);
                    return newCustomer.id;
                }
            } catch (registerErr) {
                console.error("Failed fallback registration:", registerErr);
            }
            
            setError("Could not create customer profile. Please try again or contact support.");
            return null;
        }
    };

    // Fetch customer by username (fallback)
    const fetchCustomerByUsername = async (username) => {
        try {
            const res = await fetch(`/api/customers/by-username/${username}`);
            if (!res.ok) {
                throw new Error("Could not find customer by username.");
            }
            
            const customer = await res.json();
            console.log('Customer data from username lookup:', customer);
            
            if (customer && customer.id) {
            setCustomerId(customer.id);
            if (currentUser?.userId) {
                localStorage.setItem(`customerId_${currentUser.userId}`, customer.id);
            }
            return customer.id;
            } else {
                throw new Error("Invalid customer data received");
            }
        } catch (err) {
            console.error("Error loading customer by username:", err);
            setError("Customer not found.");
            return null;
        }
    };
    
    // Get current customer ID based on logged in user
    const getCurrentCustomerId = async () => {
        // If we already have the customer ID in state, use it
        if (customerId) return customerId;
        
        // If user is logged in, try to get customer by user ID
        if (currentUser?.userId) {
            try {
            const id = await fetchCustomerByUserId(currentUser.userId);
                if (id) {
                    setCustomerId(id);
                    return id;
                }
            } catch (err) {
                console.error('Error fetching customer by user ID:', err);
            }
        }
        
        // If user is logged in with username but no userId, try by username
        if (currentUser?.username) {
            try {
                const id = await fetchCustomerByUsername(currentUser.username);
                if (id) {
                    setCustomerId(id);
                    return id;
                }
            } catch (err) {
                console.error('Error fetching customer by username:', err);
            }
        }
        
        // No fallback to default customer - require login
        setError("Please log in to use the cart");
        return null;
    };

    const fetchCart = async (custId) => {
        setLoading(true);
        setError(null);
        try {
            // Use provided ID or get the current customer ID
            let id = custId;
            if (!id) {
                console.log('No customer ID provided, attempting to get current');
                id = await getCurrentCustomerId();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            console.log('Fetching cart for customer:', id);
            const response = await fetch(`/api/cart/${id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch cart data');
            }
            const data = await response.json();
            console.log('Cart data received:', data);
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
            // Use provided ID or get the current customer ID
            let id = custId;
            if (!id && id !== 0) {  // Allow for customer ID 0 if that's valid
                console.log('No customer ID provided, getting current customer ID');
                id = await getCurrentCustomerId();
                if (!id && id !== 0) {
                    throw new Error('Please log in to add items to your cart');
                }
            }
            
            console.log('Using customer ID for cart operation:', id);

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
                console.error('Cart add response:', errText);
                throw new Error(errText || 'Failed to add item to cart');
            }

            await fetchCart(id);
            
            // Auto-open cart after adding item for better UX
            setIsCartOpen(true);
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
            let id = custId;
            if (!id) {
                id = await getCurrentCustomerId();
                if (!id) {
                    throw new Error('Customer ID not available');
                }
            }

            const response = await fetch(`/api/cart/update?customerId=${id}&menuItemId=${menuItemId}&quantity=${quantity}`, {
                method: 'PATCH'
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
            // Use provided ID or get the current customer ID
            let id = custId;
            if (!id) {
                id = await getCurrentCustomerId();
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
            // Use provided ID or get the current customer ID
            let id = custId;
            if (!id) {
                id = await getCurrentCustomerId();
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