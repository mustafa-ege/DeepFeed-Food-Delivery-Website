import React from 'react';
import { Button } from 'react-bootstrap';

const RestaurantHeader = ({ restaurant, onBack }) => {
    if (!restaurant) return null;

    // Determine the image source
    let imageSrc = '/assets/default-restaurant.jpeg';
    if (restaurant.imageUrl) {
        imageSrc = restaurant.imageUrl.startsWith('http')
            ? restaurant.imageUrl
            : `http://localhost:8080/${restaurant.imageUrl}`;
    }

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