import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Button, Spinner } from 'react-bootstrap';
import { FaFireAlt } from 'react-icons/fa';
import '../../styles/CartSidebar.css';

const CartSidebar = () => {
    const {
        cart,
        loading,
        error,
        isCartOpen,
        closeCart,
        updateQuantity,
        removeItem,
        clearCart
    } = useCart();

    const navigate = useNavigate();
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutError, setCheckoutError] = useState(null);

    const handleCheckout = async () => {
        if (!cart || cart.cartItems.length === 0) return;

        setCheckoutLoading(true);
        setCheckoutError(null);

        try {
            const subtotal = cart?.cartItems.reduce((acc, item) =>
                acc + (item.menuItem?.price || 0) * item.quantity, 0);

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer_id: cart.customer_id,
                    cart_id: cart.id,
                    total_amount: subtotal,
                    delivery_address: '123 Main St, Anytown, USA',
                    payment_method: 'CREDIT_CARD',
                    payment_status: 'PAID',
                    order_status: 'PLACED',
                }),
            });

            if (!response.ok) throw new Error('Failed to place order');

            const orderData = await response.json();
            await clearCart(cart.customer_id);
            navigate(`/order-confirmation/${orderData.id}`);
            closeCart();
        } catch (err) {
            console.error('Error during checkout:', err);
            setCheckoutError(err.message);
        } finally {
            setCheckoutLoading(false);
        }
    };

    const handleUpdateQuantity = (menuItemId, newQuantity) => {
        if (newQuantity < 1) {
            removeItem(cart.customer_id, menuItemId);
        } else {
            updateQuantity(cart.customer_id, menuItemId, newQuantity);
        }
    };

    if (!isCartOpen) return null;

    const subtotal = cart?.cartItems.reduce((acc, item) =>
        acc + (item.menuItem?.price || 0) * item.quantity, 0);

    const totalCalories = cart?.cartItems.reduce((acc, item) =>
        acc + (item.menuItem?.calories || 0) * item.quantity, 0);

    return (
        <div className="cart-sidebar-overlay">
            <div className="cart-sidebar">
                <div className="cart-header">
                    <h3>Your Cart</h3>
                    <button className="close-button" onClick={closeCart}>×</button>
                </div>

                <div className="cart-content">
                    {loading && (
                        <div className="text-center p-4">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2">Loading your cart...</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            <p>Error: {error}</p>
                            <Button variant="outline-primary" size="sm" onClick={() => window.location.reload()}>
                                Try Again
                            </Button>
                        </div>
                    )}

                    {!loading && !error && cart && cart.cartItems.length === 0 && (
                        <div className="empty-cart">
                            <p>Your cart is empty</p>
                            <Button variant="outline-primary" onClick={closeCart}>
                                Continue Shopping
                            </Button>
                        </div>
                    )}

                    {!loading && !error && cart && cart.cartItems.length > 0 && (
                        <>
                            <div className="cart-items">
                                {cart.cartItems.map((item) => (
                                    <div key={item.id} className="cart-item">
                                        <div className="item-info">
                                            <h5>{item.menuItem?.name || 'Unnamed Item'}</h5>
                                            <p className="price">
                                                ${((item.menuItem?.price || 0) * item.quantity).toFixed(2)}
                                            </p>
                                        </div>

                                        <div className="item-actions">
                                            <div className="quantity-control">
                                                <button
                                                    onClick={() => handleUpdateQuantity(item.menu_item_id, item.quantity - 1)}
                                                    className="quantity-btn"
                                                >
                                                    -
                                                </button>
                                                <span className="quantity">{item.quantity}</span>
                                                <button
                                                    onClick={() => handleUpdateQuantity(item.menu_item_id, item.quantity + 1)}
                                                    className="quantity-btn"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <button
                                                className="remove-btn"
                                                onClick={() => removeItem(cart.customer_id, item.menu_item_id)}
                                            >
                                                🗑️
                                            </button>
                                        </div>

                                        {item.special_instructions && (
                                            <div className="special-instructions">
                                                <small><strong>Special Instructions:</strong> {item.special_instructions}</small>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="cart-summary">
                                <div className="summary-row total">
                                    <span>Total:</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="summary-row total">
                                    <span>Total Calories:</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FaFireAlt style={{ color: 'orangered' }} />
                    <strong>{totalCalories} cal</strong>
                  </span>
                                </div>
                            </div>

                            {checkoutError && (
                                <div className="checkout-error">
                                    <p>{checkoutError}</p>
                                </div>
                            )}

                            <div className="cart-actions">
                                <Button
                                    variant="outline-secondary"
                                    onClick={() => clearCart(cart.customer_id)}
                                    disabled={loading || checkoutLoading}
                                    className="clear-cart-btn"
                                >
                                    Clear Cart
                                </Button>

                                <Button
                                    variant="primary"
                                    className="checkout-btn"
                                    onClick={handleCheckout}
                                    disabled={loading || checkoutLoading}
                                >
                                    {checkoutLoading ? (
                                        <>
                                            <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                                            <span className="ms-2">Processing...</span>
                                        </>
                                    ) : 'Checkout'}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CartSidebar;
