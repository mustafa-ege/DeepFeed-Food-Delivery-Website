import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { useCart } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { FaFireAlt, FaShoppingCart } from 'react-icons/fa';

const RestaurantMenu = () => {
    const { id } = useParams(); // restaurantId
    const navigate = useNavigate();
    const { addToCart, loading: cartLoading, error: cartError } = useCart();
    const { currentUser } = useContext(AuthContext);
    const [showLoginModal, setShowLoginModal] = useState(false);

    const [menuItems, setMenuItems] = useState([]);
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addingItemId, setAddingItemId] = useState(null);

    // Load restaurant + menu
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [menuRes, restaurantRes] = await Promise.all([
                    fetch(`/api/menu-management/restaurants/${id}/menu-items`),
                    fetch(`/api/restaurants/${id}`),
                ]);

                if (!menuRes.ok || !restaurantRes.ok) {
                    throw new Error('Failed to fetch menu or restaurant data');
                }

                const menuData = await menuRes.json();
                const restaurantData = await restaurantRes.json();

                setMenuItems(menuData);
                setRestaurant(restaurantData);
            } catch (err) {
                console.error(err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleAddToCart = async (item) => {
        if (!currentUser) {
            setShowLoginModal(true);
            return;
        }

        try {
            setAddingItemId(item.id);
            await addToCart(null, item.id, 1, '');
        } catch (err) {
            console.error("Error adding to cart:", err);
            setError("Could not add item to cart: " + err.message);
        } finally {
            setAddingItemId(null);
        }
    };

    const handleLoginRedirect = () => {
        setShowLoginModal(false);
        navigate('/login');
    };

    // Group by category
    const groupedItems = menuItems.reduce((acc, item) => {
        const cat = item.category || 'Other';
        acc[cat] = acc[cat] || [];
        acc[cat].push(item);
        return acc;
    }, {});

    if (loading) {
        return (
            <Container className="text-center mt-5">
                <Spinner animation="border" />
                <p>Loading menu...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="text-center mt-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-5">
            <Button variant="link" onClick={() => navigate(-1)} className="back-link">
                <i className="fas fa-arrow-left me-2"></i>
                Back to restaurants
            </Button>

            {restaurant && (
                <Card className="mb-4 restaurant-info-card">
                    {restaurant.imageUrl && (
                        <Card.Img 
                            variant="top" 
                            src={restaurant.imageUrl.startsWith('http') ? restaurant.imageUrl : `http://localhost:8080/${restaurant.imageUrl}`}
                            style={{ height: '300px', objectFit: 'cover' }}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/800x250?text=Restaurant+Image+Not+Available';
                                console.log(`Failed to load restaurant image: ${restaurant.name}, URL: ${restaurant.imageUrl}`);
                            }}
                        />
                    )}
                    <Card.Body>
                        <Card.Title className="restaurant-title">{restaurant.name}</Card.Title>
                        <Card.Text className="restaurant-description">{restaurant.description}</Card.Text>
                        <div className="restaurant-details">
                            <p><strong>Hours:</strong> {restaurant.businessHours || 'N/A'}</p>
                            <p><strong>Address:</strong> {restaurant.address || 'N/A'}</p>
                        </div>
                    </Card.Body>
                </Card>
            )}

            <h2 className="menu-title">Menu</h2>

            {cartError && <Alert variant="danger" className="mb-3">{cartError}</Alert>}

            {Object.keys(groupedItems).length === 0 ? (
                <p className="text-center mt-4">No menu items available for this restaurant.</p>
            ) : (
                Object.entries(groupedItems).map(([category, items]) => (
                    <div key={category} className="menu-category mb-5">
                        <h4 className="category-title mb-3">{category}</h4>
                        <Row xs={1} md={2} lg={3} className="g-4">
                            {items.map(item => (
                                <Col key={item.id}>
                                    <Card className="menu-item-card h-100">
                                        <div className="menu-item-image">
                                            {item.imageUrl ? (
                                                <Card.Img
                                                    variant="top"
                                                    src={item.imageUrl.startsWith('http') ? item.imageUrl : `http://localhost:8080/${item.imageUrl}`}
                                                    alt={item.name}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' , maxHeight: '250px'}}

                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = '/assets/default-food.png';
                                                    }}
                                                />
                                            ) : (
                                                <img
                                                    src="/assets/default-food.png"
                                                    alt="Default food"
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            )}
                                        </div>
                                        <Card.Body className="d-flex flex-column">
                                            <div className="menu-item-header d-flex align-items-center justify-content-between mb-1">
                                                <Card.Title className="menu-item-title mb-0">{item.name}</Card.Title>
                                                <div className="menu-item-popular" style={{ minWidth: '60px', textAlign: 'right' }}>
                                                    {item.isPopular ? (
                                                        <Badge bg="warning" text="dark" className="popular-badge">Popular</Badge>
                                                    ) : (
                                                        <span style={{ display: 'inline-block', minHeight: '24px' }}></span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="menu-item-price mb-1" style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '1.1rem' }}>
                                                ${item.price.toFixed(2)}
                                            </div>
                                            <Card.Text className="menu-item-description flex-grow-1 mb-2">{item.description}</Card.Text>
                                            <div className="menu-item-details d-flex align-items-center mb-2" style={{ minHeight: '22px' }}>
                                                <div className="calories d-flex align-items-center">
                                                    <FaFireAlt className="me-1" />
                                                    {item.calories ? `${item.calories} cal` : ''}
                                                </div>
                                                {item.allergens && (
                                                    <div className="allergens ms-3">Contains: {item.allergens}</div>
                                                )}
                                            </div>
                                            <Button
                                                variant="primary"
                                                onClick={() => handleAddToCart(item)}
                                                className="add-to-cart-btn mt-auto"
                                                disabled={addingItemId === item.id || cartLoading}
                                            >
                                                {addingItemId === item.id ? (
                                                    <>
                                                        <Spinner
                                                            as="span"
                                                            animation="border"
                                                            size="sm"
                                                            role="status"
                                                            aria-hidden="true"
                                                            className="me-2"
                                                        />
                                                        Adding...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaShoppingCart className="me-2" />
                                                        Add to Cart
                                                    </>
                                                )}
                                            </Button>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </div>
                ))
            )}

            {/* Login Modal */}
            <Modal show={showLoginModal} onHide={() => setShowLoginModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Login Required</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>You need to be logged in to add items to your cart.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowLoginModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleLoginRedirect}>
                        Go to Login
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default RestaurantMenu;
