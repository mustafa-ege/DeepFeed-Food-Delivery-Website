import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import axios from 'axios';
import { Button, Spinner, Form, Alert } from 'react-bootstrap';
import { FaFireAlt, FaTag, FaTruck } from 'react-icons/fa';
import '../../styles/CartSidebar.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

const CartSidebar = () => {
    const {
        cart,
        loading,
        error,
        isCartOpen,
        closeCart,
        updateQuantity,
        removeItem,
        clearCart,
    } = useCart();

    const { currentUser } = useContext(AuthContext);
    const { settings } = useSettings();
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [discountCode, setDiscountCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState(null);
    const [discountError, setDiscountError] = useState('');
    const [applyingDiscount, setApplyingDiscount] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        if (!currentUser?.userId) return; // Skip if no userId yet

        const fetchCustomerId = async () => {
            try {
                const response = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(response.data.id);
            } catch (err) {
                console.error('Failed to fetch customer ID:', err);
            }
        };

        fetchCustomerId();
    }, [currentUser?.userId]);  // This is the dependency, when this changes i.e the userId is loaded the function will run again


    const handleCheckout = async () => {
        console.log(cart);
        if (!cart || cart.cartItems.length === 0 || !cart.customer?.id) return;

        closeCart(); // no need for async wait here
        navigate('/checkout', {
            state: {
                appliedDeliveryFee,
                subtotal,
                discountAmount,
                total
            }
        });

    };


    const handleUpdateQuantity = (menuItemId, newQuantity) => {
        const realCustomerId = cart?.customer?.id;


        console.log('Trying update:', { menuItemId, newQuantity, realCustomerId });

        if (!realCustomerId) return;

        if (newQuantity < 1) {
            removeItem(realCustomerId, menuItemId);
        } else {
            updateQuantity(realCustomerId, menuItemId, newQuantity);
        }
    };

    const handleApplyDiscount = async () => {
        if (!discountCode.trim() || !subtotal) return;

        setApplyingDiscount(true);
        setDiscountError('');

        try {
            const response = await axios.get(`${API_BASE_URL}/api/discounts/calculate`, {
                params: {
                    orderTotal: subtotal,
                    discountCode: discountCode.trim()
                }
            });

            if (response.data > 0) {
                setAppliedDiscount({
                    code: discountCode,
                    amount: response.data
                });
                setDiscountCode('');
            } else {
                setDiscountError('Invalid or expired discount code');
            }
        } catch (error) {
            setDiscountError('Error applying discount code');
            console.error('Error applying discount:', error);
        } finally {
            setApplyingDiscount(false);
        }
    };

    const handleRemoveDiscount = () => {
        setAppliedDiscount(null);
        setDiscountCode('');
        setDiscountError('');
    };

    if (!isCartOpen) return null;

    const subtotal = cart?.cartItems.reduce((acc, item) =>
        acc + (item.menuItem?.price || 0) * item.quantity, 0
    );

    const discountAmount = appliedDiscount?.amount || 0;
    const minOrderAmount = parseFloat(settings?.minOrderAmount || 0);
    const deliveryFee = parseFloat(settings?.deliveryFee || 0);
    
    // Apply delivery fee only when subtotal is more than minOrderAmount
    const showDeliveryFee = subtotal > 0;
    const appliedDeliveryFee = subtotal > 0 ? deliveryFee : 0;
    
    const total = subtotal - discountAmount + appliedDeliveryFee;
    const isOrderBelowMinimum = subtotal > 0 && subtotal < minOrderAmount;

    const totalCalories = cart?.cartItems.reduce((acc, item) =>
        acc + (item.menuItem?.calories || 0) * item.quantity, 0
    );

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
                                                onClick={() => removeItem(customerId || cart?.customer_id, item.menu_item_id)}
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

                            <div className="discount-section">
                                <div className="discount-form">
                                    <Form.Group className="mb-3">
                                        <Form.Label>Have a discount code?</Form.Label>
                                        <div className="d-flex">
                                            <Form.Control
                                                type="text"
                                                placeholder="Enter code"
                                                value={discountCode}
                                                onChange={(e) => setDiscountCode(e.target.value)}
                                                isInvalid={!!discountError}
                                            />
                                            <Button
                                                variant="outline-primary"
                                                onClick={handleApplyDiscount}
                                                disabled={!discountCode.trim() || applyingDiscount}
                                                className="ms-2"
                                            >
                                                {applyingDiscount ? (
                                                    <Spinner animation="border" size="sm" />
                                                ) : 'Apply'}
                                            </Button>
                                        </div>
                                        {discountError && (
                                            <Form.Text className="text-danger">
                                                {discountError}
                                            </Form.Text>
                                        )}
                                    </Form.Group>
                                </div>

                                {appliedDiscount && (
                                    <div className="applied-discount">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <FaTag className="me-2" />
                                                <span>Discount applied: {appliedDiscount.code}</span>
                                            </div>
                                            <Button
                                                variant="link"
                                                size="sm"
                                                onClick={handleRemoveDiscount}
                                                className="text-danger"
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="cart-summary">
                                <div className="summary-row">
                                    <span>Subtotal:</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                {appliedDiscount && (
                                    <div className="summary-row discount">
                                        <span>Discount:</span>
                                        <span>-${discountAmount.toFixed(2)}</span>
                                    </div>
                                )}
                                {showDeliveryFee && (
                                    <div className="summary-row">
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FaTruck style={{ color: '#6c757d' }} />
                                            <span>Delivery Fee:</span>
                                        </span>
                                        <span>${appliedDeliveryFee.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="summary-row total">
                                    <span>Total:</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                                <div className="summary-row total">
                                    <span>Total Calories:</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <FaFireAlt style={{ color: 'orangered' }} />
                                        <strong>{totalCalories} cal</strong>
                                    </span>
                                </div>
                                
                                {isOrderBelowMinimum && (
                                    <Alert variant="warning" className="mt-3 mb-0">
                                        <small>
                                            Minimum order amount is ${minOrderAmount.toFixed(2)}. 
                                            Please add ${(minOrderAmount - subtotal).toFixed(2)} more to proceed.
                                        </small>
                                    </Alert>
                                )}
                            </div>

                            <div className="cart-actions">
                                <Button
                                    variant="outline-secondary"
                                    onClick={() => clearCart(customerId || cart?.customer_id)}
                                    disabled={loading || checkoutLoading}
                                    className="clear-cart-btn"
                                >
                                    Clear Cart
                                </Button>

                                <Button
                                    variant="primary"
                                    className="checkout-btn"
                                    onClick={handleCheckout}
                                    disabled={loading || checkoutLoading || isOrderBelowMinimum}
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
