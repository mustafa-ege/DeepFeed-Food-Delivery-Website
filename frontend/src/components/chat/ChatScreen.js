import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, ListGroup, Form, Button, Spinner, Badge, Modal } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { chatIconRef } from '../Header';
import { BsPeople, BsInfoCircle, BsSend, BsShieldCheck } from 'react-icons/bs';
import { FaShoppingBag, FaUserShield } from 'react-icons/fa';
import '../../styles/Chat.css';

const ChatScreen = () => {
    const [chatRooms, setChatRooms] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [creatingChat, setCreatingChat] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const { currentUser } = useContext(AuthContext);
    const [roomUnreadCounts, setRoomUnreadCounts] = useState({});
    const [allUsers, setAllUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showParticipants, setShowParticipants] = useState(false);
    const [showOrderDetails, setShowOrderDetails] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isTyping, setIsTyping] = useState(false);
    const [showUserInfo, setShowUserInfo] = useState(false);
    const [userInfo, setUserInfo] = useState(null);

    // Emoji and description mapping for order statuses
    const statusDisplayMap = {
        PENDING:      { emoji: '⏳', desc: 'Waiting for confirmation' },
        CONFIRMED:    { emoji: '✅', desc: 'Order confirmed' },
        IN_PREPARATION: { emoji: '👨‍🍳', desc: 'Being prepared' },
        READY_FOR_PICKUP: { emoji: '📦', desc: 'Ready for pickup' },
        ASSIGNED_TO_COURIER: { emoji: '🛵', desc: 'Courier assigned' },
        PICKED_UP:    { emoji: '🚚', desc: 'Out for delivery' },
        DELIVERED:    { emoji: '🏠', desc: 'Delivered' },
        REJECTED:     { emoji: '❌', desc: 'Rejected' },
        DELAYED:      { emoji: '⏰', desc: 'Delayed' },
        CANCELLED:    { emoji: '🚫', desc: 'Cancelled' },
    };

    useEffect(() => {
        if (currentUser) {
            fetchChatRooms();
            if (currentUser.role === 'CUSTOMER') {
                fetchCustomerIdAndOrders();
            } else if (currentUser.role === 'RESTAURANT_OWNER') {
                fetchRestaurantOwnerOrders();
            } else if (currentUser.role === 'COURIER') {
                fetchCourierOrders();
            } else if (currentUser.role === 'ADMIN') {
                fetchAllUsers();
            }
        }
    }, [currentUser]);

    useEffect(() => {
        if (selectedRoom) {
            fetchMessages();
            // Mark messages as read when opening a chat room
            markMessagesAsRead().then(() => {
                // After marking messages as read, update unread counts
                fetchUnreadCounts();
                // Update global unread count in ChatIcon
                if (chatIconRef.current && chatIconRef.current.setUnreadCount) {
                    const totalUnread = Object.values(roomUnreadCounts).reduce((a, b) => a + b, 0);
                    chatIconRef.current.setUnreadCount(totalUnread);
                }
            });
        }
    }, [selectedRoom]);

    const fetchChatRooms = async () => {
        try {
            const response = await axios.get(`/api/chat/rooms/user/${currentUser.userId}`);
            setChatRooms(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            setChatRooms([]); // Always set to array on error
            console.error('Error fetching chat rooms:', error);
        }
    };

    const fetchCustomerIdAndOrders = async () => {
        setLoadingOrders(true);
        try {
            const res = await axios.get(`/api/customers/by-user/${currentUser.userId}`);
            setCustomerId(res.data.id);
            await fetchOrders(res.data.id);
        } catch (error) {
            setOrders([]);
            console.error('Error fetching customerId/orders:', error);
        } finally {
            setLoadingOrders(false);
        }
    };

    const fetchOrders = async (custId) => {
        setLoadingOrders(true);
        try {
            const response = await axios.get(`/api/orders/by-customer/${custId}`);
            setOrders(response.data);
        } catch (error) {
            setOrders([]);
            console.error('Error fetching orders:', error);
        } finally {
            setLoadingOrders(false);
        }
    };

    const fetchMessages = async () => {
        try {
            const response = await axios.get(`/api/chat/rooms/${selectedRoom.id}/messages`);
            setMessages(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            setMessages([]); // Always set to array on error
            console.error('Error fetching messages:', error);
        }
    };

    const markMessagesAsRead = async () => {
        try {
            await axios.post(`/api/chat/rooms/${selectedRoom.id}/read`, null, {
                params: { userId: currentUser.userId }
            });
            // Optimistically update unread counts for this room
            setRoomUnreadCounts(prev => {
                const newCounts = { ...prev, [selectedRoom.id]: 0 };
                // Update chat icon badge immediately
                if (chatIconRef.current && chatIconRef.current.setUnreadCount) {
                    const totalUnread = Object.values(newCounts).reduce((a, b) => a + b, 0);
                    chatIconRef.current.setUnreadCount(totalUnread);
                }
                return newCounts;
            });
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            await axios.post(`/api/chat/rooms/${selectedRoom.id}/messages`, null, {
                params: {
                    senderId: currentUser.userId,
                    content: newMessage
                }
            });
            setNewMessage('');
            fetchMessages();
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase();
    };

    // Check if a chat room exists for a given orderId
    const getChatRoomByOrderId = (orderId) => {
        return chatRooms.find(room => room.order && room.order.orderId === orderId);
    };

    // Create or fetch chat room for an order
    const handleStartChat = async (orderId) => {
        setCreatingChat(true);
        try {
            const response = await axios.post(`/api/chat/rooms/order/${orderId}`);
            // Refresh chat rooms and select the new one
            await fetchChatRooms();
            const newRoom = response.data;
            setSelectedRoom(newRoom);
        } catch (error) {
            console.error('Error creating/fetching chat room:', error);
        } finally {
            setCreatingChat(false);
        }
    };

    // Fetch orders for restaurant owner
    const fetchRestaurantOwnerOrders = async () => {
        setLoadingOrders(true);
        try {
            const response = await axios.get(`/api/orders/by-restaurant-owner/${currentUser.userId}`);
            setOrders(response.data);
        } catch (error) {
            setOrders([]);
            console.error('Error fetching restaurant owner orders:', error);
        } finally {
            setLoadingOrders(false);
        }
    };

    // Fetch orders for courier
    const fetchCourierOrders = async () => {
        setLoadingOrders(true);
        try {
            const response = await axios.get(`/api/courier/user/${currentUser.userId}/orders`);
            setOrders(response.data);
        } catch (error) {
            setOrders([]);
            console.error('Error fetching courier orders:', error);
        } finally {
            setLoadingOrders(false);
        }
    };

    // Fetch unread counts for all chat rooms
    const fetchUnreadCounts = async () => {
        if (!Array.isArray(chatRooms) || chatRooms.length === 0) return;
        const counts = {};
        await Promise.all(chatRooms.map(async (room) => {
            try {
                const res = await axios.get(`/api/chat/rooms/${room.id}/unread/count/${currentUser.userId}`);
                counts[room.id] = res.data;
            } catch {
                counts[room.id] = 0;
            }
        }));
        setRoomUnreadCounts(counts);
    };

    useEffect(() => {
        if (chatRooms.length > 0 && currentUser) {
            fetchUnreadCounts();
        }
    }, [chatRooms, currentUser]);

    // Fetch all users for admin
    const fetchAllUsers = async () => {
        try {
            const res = await axios.get('/api/users');
            // Exclude self (admin)
            setAllUsers(res.data.filter(u => u.id !== currentUser.userId));
        } catch (error) {
            setAllUsers([]);
            console.error('Error fetching users:', error);
        }
    };

    // Admin: Start or open direct chat with a user
    const handleStartDirectChat = async (userId) => {
        try {
            const response = await axios.post(`/api/chat/rooms/direct`, null, {
                params: { userId1: currentUser.userId, userId2: userId }
            });
            await fetchChatRooms();
            setSelectedRoom(response.data);
        } catch (error) {
            console.error('Error creating/fetching direct chat room:', error);
        }
    };

    // Helper: Is this chat room a direct chat?
    const isDirectChatRoom = (room) => !room.order && room.participants && room.participants.length === 2;
    // Helper: Get the other user's name in a direct chat
    const getDirectChatOtherUserName = (room) => {
        if (!isDirectChatRoom(room)) return '';
        const other = room.participants.find(u => u.id !== currentUser.userId);
        return other ? other.name : '';
    };

    // Filtered users for search
    const filteredUsers = allUsers.filter(user => {
        if (!searchTerm) return true;
        if (searchTerm.startsWith('@')) {
            return user.username.toLowerCase().includes(searchTerm.slice(1).toLowerCase());
        }
        return user.name.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleOrderClick = (order) => {
        setSelectedOrder(order);
        setShowOrderDetails(true);
    };

    const getStatusBadgeVariant = (status) => {
        const variants = {
            'PENDING': 'warning',
            'CONFIRMED': 'info',
            'IN_PREPARATION': 'primary',
            'READY_FOR_PICKUP': 'success',
            'DELIVERED': 'success',
            'CANCELLED': 'danger'
        };
        return variants[status] || 'secondary';
    };

    return (
        <Container fluid className="chat-container">
            <Row className="h-100">
                <Col md={4} className="chat-sidebar">
                    {currentUser.role === 'ADMIN' && (
                        <Card className="mb-3">
                            <Card.Header className="d-flex justify-content-between align-items-center">
                                <span>Users</span>
                                <Form.Control
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-50"
                                />
                            </Card.Header>
                            <Card.Body>
                                {allUsers.length === 0 ? (
                                    <div className="text-muted">No users found.</div>
                                ) : (
                                    <div className="admin-user-list">
                                        {allUsers
                                            .filter(user => 
                                                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                user.username.toLowerCase().includes(searchTerm.toLowerCase())
                                            )
                                            .map(user => {
                                                let roleEmoji = '👤';
                                                if (user.role === 'COURIER') roleEmoji = '🏍️';
                                                else if (user.role === 'RESTAURANT_OWNER') roleEmoji = '🍽️';
                                                return (
                                                    <div
                                                        key={user.id}
                                                        className="user-card user-card-clickable"
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={() => handleStartDirectChat(user.id)}
                                                        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && handleStartDirectChat(user.id)}
                                                    >
                                                        <div className="user-avatar" style={{ fontSize: '1.3rem', background: 'none', color: 'inherit' }}>{roleEmoji}</div>
                                                        <div className="user-info">
                                                            <div className="user-username" style={{ fontWeight: 700, fontSize: '1.08em', color: 'var(--text-primary)' }}>@{user.username}</div>
                                                            <div className="user-fullname" style={{ fontSize: '0.78em', color: 'var(--text-secondary)', fontWeight: 400 }}>{user.name}</div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    )}
                    <Card className="mb-3">
                        <Card.Header>Chat Rooms</Card.Header>
                        <ListGroup variant="flush" className="chat-room-list">
                            {Array.isArray(chatRooms) && chatRooms.map(room => {
                                const isDirect = isDirectChatRoom(room);
                                const otherUser = isDirect ? room.participants.find(u => u.id !== currentUser.userId) : null;
                                return (
                                    <ListGroup.Item
                                        key={room.id}
                                        action
                                        className={`chat-room-item ${selectedRoom?.id === room.id ? 'active' : ''}`}
                                        onClick={() => setSelectedRoom(room)}
                                    >
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div className="d-flex align-items-center gap-2">
                                                {isDirect ? (
                                                    <>
                                                        <FaUserShield className="text-warning" size={18} />
                                                        <span>Admin Chat: {getDirectChatOtherUserName(room)}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaShoppingBag className="text-primary" />
                                                        <span>Order #{room.order.orderId}</span>
                                                    </>
                                                )}
                                            </div>
                                            {roomUnreadCounts[room.id] > 0 && (
                                                <Badge bg="danger" pill>{roomUnreadCounts[room.id]}</Badge>
                                            )}
                                        </div>
                                    </ListGroup.Item>
                                );
                            })}
                        </ListGroup>
                    </Card>

                    {(currentUser.role === 'CUSTOMER' || currentUser.role === 'RESTAURANT_OWNER' || currentUser.role === 'COURIER') && (
                        <Card>
                            <Card.Header>Your Orders</Card.Header>
                            <Card.Body className="p-0">
                                {loadingOrders ? (
                                    <div className="text-center p-3">
                                        <Spinner animation="border" variant="primary" />
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="text-muted p-3">No orders found.</div>
                                ) : (
                                    <ListGroup variant="flush" className="chat-room-list your-orders-section">
                                        {orders.map(order => {
                                            const chatRoom = getChatRoomByOrderId(order.orderId);
                                            const statusInfo = statusDisplayMap[order.orderStatus] || { emoji: '', desc: order.orderStatus };
                                            return (
                                                <ListGroup.Item key={order.orderId} className="chat-room-item">
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <div>
                                                            <div>Order #{order.orderId}</div>
                                                            <div className="d-flex align-items-center gap-2 mt-1">
                                                                <span style={{ fontSize: '1.2em' }}>{statusInfo.emoji}</span>
                                                                <small className="text-muted">
                                                                    {order.statusNotes ? order.statusNotes : statusInfo.desc}
                                                                </small>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            variant={chatRoom ? "outline-success" : "outline-primary"}
                                                            disabled={creatingChat}
                                                            onClick={() => handleStartChat(order.orderId)}
                                                        >
                                                            {chatRoom ? "Open Chat" : "Start Chat"}
                                                        </Button>
                                                    </div>
                                                </ListGroup.Item>
                                            );
                                        })}
                                    </ListGroup>
                                )}
                            </Card.Body>
                        </Card>
                    )}
                </Col>
                <Col md={8} className="chat-main">
                    {selectedRoom ? (
                        <>
                            <div className="chat-header">
                                <div className="d-flex align-items-center gap-2">
                                    <h5 className="mb-0">
                                        {isDirectChatRoom(selectedRoom)
                                            ? `Admin Chat: ${getDirectChatOtherUserName(selectedRoom)}`
                                            : `Order #${selectedRoom.order.orderId}`
                                        }
                                    </h5>
                                    {isDirectChatRoom(selectedRoom) && (
                                        <Button
                                            variant="light"
                                            size="sm"
                                            className="ms-2 p-1 info-icon-btn"
                                            style={{ borderRadius: '50%', minWidth: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            onClick={() => {
                                                const otherUser = selectedRoom.participants.find(u => u.id !== currentUser.userId);
                                                setUserInfo(otherUser);
                                                setShowUserInfo(true);
                                            }}
                                        >
                                            <BsInfoCircle size={16} color="#4CAF50" />
                                        </Button>
                                    )}
                                    {!isDirectChatRoom(selectedRoom) && (
                                        <Button
                                            variant="light"
                                            size="sm"
                                            className="ms-2 info-icon-btn subtle-info-btn"
                                            onClick={() => handleOrderClick(selectedRoom.order)}
                                            style={{ borderRadius: '50%', padding: '0.5rem', width: '2.25rem', height: '2.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(76,175,80,0.08)' }}
                                        >
                                            <BsInfoCircle size={18} color="#4CAF50" />
                                        </Button>
                                    )}
                                </div>
                                <Button
                                    variant="light"
                                    className="participants-button"
                                    onClick={() => setShowParticipants(true)}
                                >
                                    <BsPeople size={20} />
                                    <span>Participants</span>
                                </Button>
                            </div>
                            <div className="chat-messages">
                                {Array.isArray(messages) && messages.map(message => (
                                    <div
                                        key={message.id}
                                        className={`message-container ${
                                            message.sender.id === currentUser.userId ? 'sent' : 'received'
                                        }`}
                                    >
                                        <div className="message-sender">
                                            {message.sender.name}
                                        </div>
                                        <div className="message-content">
                                            {message.content}
                                        </div>
                                        <div className="message-timestamp">
                                            {formatTime(message.timestamp)}
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div className="typing-indicator">
                                        <div className="typing-dot"></div>
                                        <div className="typing-dot"></div>
                                        <div className="typing-dot"></div>
                                    </div>
                                )}
                            </div>
                            <div className="chat-input">
                                <Form onSubmit={sendMessage}>
                                    <Form.Control
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <Button type="submit" variant="primary">
                                        <BsSend size={16} />
                                    </Button>
                                </Form>
                            </div>
                        </>
                    ) : (
                        <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                            Select a chat room to start messaging
                        </div>
                    )}
                </Col>
            </Row>

            {/* Participants Modal */}
            <Modal
                show={showParticipants}
                onHide={() => setShowParticipants(false)}
                centered
                className="participants-modal"
            >
                <Modal.Header closeButton>
                    <Modal.Title>Chat Participants</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedRoom?.participants.map(participant => (
                        <div key={participant.id} className="participant-item">
                            <div className="participant-avatar">
                                {getInitials(participant.name)}
                            </div>
                            <div className="participant-info">
                                <div className="participant-name">{participant.name}</div>
                                <div className="participant-role">@{participant.username}</div>
                            </div>
                        </div>
                    ))}
                </Modal.Body>
            </Modal>

            {/* Order Details Modal */}
            <Modal
                show={showOrderDetails}
                onHide={() => setShowOrderDetails(false)}
                centered
                className="order-details-modal"
            >
                <Modal.Header closeButton>
                    <Modal.Title>Order #{selectedOrder?.orderId} Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedOrder && (
                        <>
                            <div className="mb-3">
                                <Badge bg={getStatusBadgeVariant(selectedOrder.orderStatus)} className="order-status-badge">
                                    {selectedOrder.orderStatus}
                                </Badge>
                            </div>
                            <div className="order-items">
                                {selectedOrder.orderItems.map(item => (
                                    <div key={item.id} className="order-item">
                                        <div className="order-item-details">
                                            <div className="order-item-name">{item.menuItem.name}</div>
                                            <div className="order-item-description">{item.menuItem.description}</div>
                                            <div className="text-muted">Quantity: {item.quantity}</div>
                                        </div>
                                        <div className="order-item-price">
                                            ${item.subtotal.toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="order-summary">
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Subtotal:</span>
                                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-2">
                                    <span>Total Calories:</span>
                                    <span>{selectedOrder.totalCalories} cal</span>
                                </div>
                                {selectedOrder.specialInstructions && (
                                    <div className="mt-3">
                                        <strong>Special Instructions:</strong>
                                        <p className="mb-0">{selectedOrder.specialInstructions}</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </Modal.Body>
            </Modal>

            {/* User Info Modal */}
            <Modal show={showUserInfo} onHide={() => setShowUserInfo(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>User Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {userInfo && (
                        <div>
                            <div style={{ fontWeight: 600, fontSize: '1.1em', marginBottom: 4 }}>@{userInfo.username}</div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95em', marginBottom: 4 }}>{userInfo.name}</div>
                            <div style={{ fontSize: '0.95em' }}>Role: <strong>{userInfo.role}</strong></div>
                        </div>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default ChatScreen;