import React from 'react';
import { Button } from 'react-bootstrap';

const RestaurantHeader = ({ restaurant, onBack }) => {
    if (!restaurant) return null;

    return (
        <div className="restaurant-header mb-4">
            <Button variant="link" onClick={onBack} className="back-button p-0 mb-3">
                <i className="fas fa-arrow-left me-2"></i>
                Back to restaurants
            </Button>

            <div className="restaurant-card">
                {restaurant.imageUrl && (
                    <div className="restaurant-image-wrapper">
                        <img
                            className="restaurant-image"
                            src={restaurant.imageUrl.startsWith('http') ? restaurant.imageUrl : `http://localhost:8080/${restaurant.imageUrl}`}
                            alt={restaurant.name}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/1200x400?text=Restaurant+Image';
                            }}
                        />
                    </div>
                )}

                <div className="restaurant-info">
                    <div className="restaurant-info-container">
                        <div className="restaurant-details">
                            <h1 className="restaurant-name">{restaurant.name}</h1>
                            <p className="restaurant-description">{restaurant.description}</p>
                        </div>

                        <div className="restaurant-metadata">
                            <div className="metadata-item">
                                <i className="far fa-clock me-2"></i>
                                <span><span className="metadata-label">Hours:</span> {restaurant.businessHours || 'N/A'}</span>
                            </div>
                            <div className="metadata-item">
                                <i className="fas fa-map-marker-alt me-2"></i>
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