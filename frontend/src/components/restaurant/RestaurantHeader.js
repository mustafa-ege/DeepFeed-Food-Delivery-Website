import React, { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { FaStar, FaStarHalfAlt, FaRegStar, FaHeart, FaRegHeart, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const RestaurantHeader = ({ restaurant, onBack }) => {
    const { currentUser } = useAuth();
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);

    useEffect(() => {
        const checkFavoriteStatus = async () => {
            if (!currentUser || currentUser.role !== 'CUSTOMER') {
                return;
            }
            
            try {
                // First get the customer by user ID
                const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                const customer = customerResponse.data;
                
                // Then get their favorites
                const favoritesResponse = await axios.get(`/api/customers/${customer.id}/favorites`);
                
                const isRestaurantFavorite = favoritesResponse.data.some(fav => fav.id === restaurant.id);
                setIsFavorite(isRestaurantFavorite);
            } catch (error) {
                console.error('Error checking favorite status:', error);
            }
        };
        
        checkFavoriteStatus();
    }, [currentUser, restaurant.id]);

    const handleFavoriteClick = async (e) => {
        e.preventDefault();
        if (!currentUser || currentUser.role !== 'CUSTOMER' || favoriteLoading) {
            return;
        }
        
        setFavoriteLoading(true);
        try {
            // First get the customer by user ID
            const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
            const customer = customerResponse.data;
            
            if (isFavorite) {
                await axios.delete(`/api/customers/${customer.id}/favorites/${restaurant.id}`);
            } else {
                await axios.post(`/api/customers/${customer.id}/favorites/${restaurant.id}`);
            }
            
            setIsFavorite(!isFavorite);
        } catch (error) {
            console.error('Error toggling favorite:', error);
            alert('Failed to update favorites. Please try again.');
        } finally {
            setFavoriteLoading(false);
        }
    };

    if (!restaurant) return null;

    // Determine the image source
    let imageSrc = '/assets/default-restaurant.jpeg';
    if (restaurant.imageUrl) {
        imageSrc = restaurant.imageUrl.startsWith('http')
            ? restaurant.imageUrl
            : `http://localhost:8080/${restaurant.imageUrl}`;
    }

    // Render stars based on rating
    const renderRatingStars = (rating) => {
        if (!rating) return <span className="text-muted">No ratings yet</span>;
        
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        // Add full stars
        for (let i = 0; i < fullStars; i++) {
            stars.push(<FaStar key={`full-${i}`} color="#ffc107" />);
        }
        
        // Add half star if needed
        if (hasHalfStar) {
            stars.push(<FaStarHalfAlt key="half" color="#ffc107" />);
        }
        
        // Add empty stars
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<FaRegStar key={`empty-${i}`} color="#ffc107" />);
        }
        
        return (
            <div className="d-flex align-items-center">
                <span className="me-2 fw-bold">{rating.toFixed(1)}</span>
                <div className="d-flex">{stars}</div>
                <span className="ms-2 text-muted">({restaurant.reviewCount || 0})</span>
            </div>
        );
    };

    return (
        <div className="restaurant-header mb-4">
            <Button variant="link" onClick={onBack} className="back-button p-0 mb-3 text-decoration-none">
                <i className="fas fa-arrow-left me-2"></i>
                Back to restaurants
            </Button>

            <div className="restaurant-card d-flex bg-white rounded-3 shadow-sm overflow-hidden">
                {/* Left side - Image */}
                <div className="restaurant-image-wrapper" style={{ width: '300px', minWidth: '300px' }}>
                    <img
                        className="restaurant-image h-100 w-100 object-fit-cover"
                        src={imageSrc}
                        alt={restaurant.name}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/assets/default-restaurant.jpeg';
                        }}
                    />
                </div>

                {/* Right side - Content */}
                <div className="restaurant-info p-4 flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <h1 className="restaurant-name mb-2">{restaurant.name}</h1>
                            <div className="restaurant-rating mb-3">
                                {renderRatingStars(restaurant.averageRating)}
                            </div>
                        </div>
                        {currentUser?.role === 'CUSTOMER' && (
                            <Button 
                                variant={isFavorite ? "danger" : "outline-danger"}
                                className="favorite-button p-2" 
                                onClick={handleFavoriteClick}
                                disabled={favoriteLoading}
                            >
                                {isFavorite ? <FaHeart size={24} /> : <FaRegHeart size={24} />}
                            </Button>
                        )}
                    </div>

                    <p className="restaurant-description text-muted mb-4">{restaurant.description}</p>

                    <div className="restaurant-metadata d-flex gap-4">
                        <div className="metadata-item d-flex align-items-center">
                            <FaClock className="me-2" style={{ color: '#6c757d' }} />
                            <div>
                                <div className="metadata-label small text-muted">Hours</div>
                                <div>{restaurant.businessHours || 'N/A'}</div>
                            </div>
                        </div>
                        <div className="metadata-item d-flex align-items-center">
                            <FaMapMarkerAlt className="me-2" style={{ color: '#6c757d' }} />
                            <div>
                                <div className="metadata-label small text-muted">Address</div>
                                <div>{restaurant.address || 'N/A'}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantHeader;