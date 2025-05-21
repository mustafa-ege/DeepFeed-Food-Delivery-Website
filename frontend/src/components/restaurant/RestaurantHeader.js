import React from 'react';
import { Button } from 'react-bootstrap';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const RestaurantHeader = ({ restaurant, onBack }) => {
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
                <span className="me-2">{rating.toFixed(1)}</span>
                <div className="d-flex">{stars}</div>
                <span className="ms-2">({restaurant.reviewCount || 0})</span>
            </div>
        );
    };

    return (
        <div className="restaurant-header mb-4">
            <Button variant="link" onClick={onBack} className="back-button p-0 mb-3">
                <i className="fas fa-arrow-left me-2"></i>
                Back to restaurants
            </Button>

            <div className="restaurant-card">
                <div className="restaurant-image-wrapper">
                    <img
                        className="restaurant-image"
                        src={imageSrc}
                        alt={restaurant.name}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/assets/default-restaurant.jpeg';
                        }}
                    />
                </div>

                <div className="restaurant-info">
                    <div className="restaurant-info-container">
                        {/* Details (left) */}
                        <div className="restaurant-details">
                            <h1 className="restaurant-name">{restaurant.name}</h1>
                            <div className="restaurant-rating mb-2">
                                {renderRatingStars(restaurant.averageRating)}
                            </div>
                            <p className="restaurant-description">{restaurant.description}</p>
                        </div>
                        {/* Metadata (right) */}
                        <div className="restaurant-metadata">
                            <div className="metadata-item">
                                <i className="far fa-clock me-2" style={{ color: '#6c757d' }}></i>
                                <span><span className="metadata-label">Hours:</span> {restaurant.businessHours || 'N/A'}</span>
                            </div>
                            <div className="metadata-item">
                                <i className="fas fa-map-marker-alt me-2" style={{ color: '#6c757d' }}></i>
                                <span><span className="metadata-label">Address:</span> {restaurant.address || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantHeader;