import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';

const OrderHistory = () => {
    const { currentUser } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [customerId, setCustomerId] = useState(null);

    useEffect(() => {
        const fetchCustomerId = async () => {
            if (!currentUser?.userId) return;

            try {
                const response = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
                setCustomerId(response.data.id);
            } catch (err) {
                console.error('Error fetching customer ID:', err);
                setError('Failed to load customer information');
            }
        };

        fetchCustomerId();
    }, [currentUser]);

    useEffect(() => {
        const fetchOrders = async () => {
            if (!customerId) return;

            try {
                setLoading(true);
                const response = await axios.get(`/api/orders/by-customer/${customerId}`);
                setOrders(response.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching orders:', err);
                setError('Failed to load order history');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [customerId]);

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'PENDING': return 'warning';
            case 'CONFIRMED': return 'info';
            case 'REJECTED': return 'danger';
            case 'IN_PREPARATION': return 'primary';
            case 'READY_FOR_PICKUP': return 'success';
            case 'DELAYED': return 'warning';
            case 'PICKED_UP': return 'primary';
            case 'DELIVERED': return 'success';
            case 'CANCELLED': return 'danger';
            default: return 'secondary';
        }
    };

    const formatDateTime = (timestamp) => {
        if (!timestamp) return 'N/A';
        return new Date(timestamp).toLocaleString();
    };

    if (loading) {
        return (
            <Container className="mt-4 d-flex justify-content-center">
                <Spinner animation="border" />
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-4">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <h2>Order History</h2>
            {orders.length === 0 ? (
                <Card className="p-4 text-center">
                    <p className="mb-0">No orders found</p>
                </Card>
            ) : (
                <Table responsive striped hover>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Restaurant</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Placed At</th>
                            <th>Delivery Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.orderId}>
                                <td>#{order.orderId}</td>
                                <td>{order.restaurant?.name}</td>
                                <td>
                                    {order.orderItems?.map(item => (
                                        <div key={item.orderItemId}>
                                            {item.quantity}x {item.menuItem?.name}
                                        </div>
                                    ))}
                                </td>
                                <td>${order.totalAmount}</td>
                                <td>
                                    <Badge bg={getStatusBadgeVariant(order.orderStatus)}>
                                        {order.orderStatus}
                                    </Badge>
                                </td>
                                <td>{formatDateTime(order.placedAt)}</td>
                                <td>{order.deliveryAddress}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </Container>
    );
};

export default OrderHistory; 