import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const CourierHeader = ({ courier }) => {
    if (!courier) return null;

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
                <span className="ms-2">({courier.reviewCount || 0})</span>
            </div>
        );
    };

    return (
        <Card className="mb-4">
            <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                        <h4 className="mb-0">{courier.user?.name || 'Courier'}</h4>
                        <div className="mt-2">
                            {renderRatingStars(courier.averageRating)}
                        </div>
                    </div>
                    <Badge 
                        bg={courier.availabilityStatus === 'AVAILABLE' ? 'success' : 'secondary'}
                    >
                        {courier.availabilityStatus || 'UNAVAILABLE'}
                    </Badge>
                </div>
                
                {courier.vehicleDetails && (
                    <div className="mt-2">
                        <span className="text-muted">Vehicle: </span>
                        {courier.vehicleDetails}
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default CourierHeader; 