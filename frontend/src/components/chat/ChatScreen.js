import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, ListGroup, Form, Button, Spinner, Badge } from 'react-bootstrap';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { chatIconRef } from '../Header';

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

    const formatTimestamp = (timestamp) => {
        return new Date(timestamp).toLocaleString();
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

    return (
        <Container fluid className="mt-4">
            <Row>
                <Col md={4}>
                    {currentUser.role === 'ADMIN' && (
                        <Card className="mb-3">
                            <Card.Header>Start Direct Chat</Card.Header>
                            <Card.Body style={{ maxHeight: 300, overflowY: 'auto' }}>
                                <Form.Group className="mb-2">
                                    <Form.Control
                                        type="text"
                                        placeholder="Search users by name or @username"
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                    />
                                </Form.Group>
                                {filteredUsers.length === 0 ? (
                                    <div>No users found.</div>
                                ) : (
                                    <ListGroup variant="flush">
                                        {filteredUsers.map(user => (
                                            <ListGroup.Item key={user.id} className="d-flex justify-content-between align-items-center">
                                                <span>{user.name} <span className="text-muted" style={{ fontSize: '0.9em' }}>@{user.username}</span></span>
                                                <Button size="sm" variant="primary" onClick={() => handleStartDirectChat(user.id)}>
                                                    Chat
                                                </Button>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </Card.Body>
                        </Card>
                    )}
                    <Card className="mb-3">
                        <Card.Header>Chat Rooms</Card.Header>
                        <ListGroup variant="flush">
                            {Array.isArray(chatRooms) && chatRooms.map(room => (
                                <ListGroup.Item
                                    key={room.id}
                                    action
                                    active={selectedRoom?.id === room.id}
                                    onClick={() => setSelectedRoom(room)}
                                    className="d-flex justify-content-between align-items-center"
                                >
                                    {isDirectChatRoom(room)
                                        ? <span>Direct Chat: {getDirectChatOtherUserName(room)}</span>
                                        : <span>Order #{room.order.orderId}</span>
                                    }
                                    {roomUnreadCounts[room.id] > 0 && (
                                        <Badge bg="danger">{roomUnreadCounts[room.id]}</Badge>
                                    )}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Card>
                    {(currentUser.role === 'CUSTOMER' || currentUser.role === 'RESTAURANT_OWNER' || currentUser.role === 'COURIER') && (
                        <Card>
                            <Card.Header>Your Orders</Card.Header>
                            <Card.Body style={{ maxHeight: 300, overflowY: 'auto' }}>
                                {loadingOrders ? (
                                    <Spinner animation="border" />
                                ) : orders.length === 0 ? (
                                    <div>No orders found.</div>
                                ) : (
                                    <ListGroup variant="flush">
                                        {orders.map(order => {
                                            const chatRoom = getChatRoomByOrderId(order.orderId);
                                            return (
                                                <ListGroup.Item key={order.orderId} className="d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <div>Order #{order.orderId}</div>
                                                        <div className="text-muted" style={{ fontSize: '0.9em' }}>{order.orderStatus}</div>
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        variant={chatRoom ? "success" : "primary"}
                                                        disabled={creatingChat}
                                                        onClick={() => handleStartChat(order.orderId)}
                                                    >
                                                        {chatRoom ? "Open Chat" : "Start Chat"}
                                                    </Button>
                                                </ListGroup.Item>
                                            );
                                        })}
                                    </ListGroup>
                                )}
                            </Card.Body>
                        </Card>
                    )}
                </Col>
                <Col md={8}>
                    {selectedRoom ? (
                        <Card>
                            <Card.Header>
                                Chat for Order #{selectedRoom?.order?.orderId ?? ''}
                            </Card.Header>
                            <Card.Body style={{ height: '400px', overflowY: 'auto' }}>
                                {Array.isArray(messages) && messages.map(message => (
                                    <div
                                        key={message.id}
                                        className={`mb-3 ${
                                            message.sender.id === currentUser.userId
                                                ? 'text-end'
                                                : 'text-start'
                                        }`}
                                    >
                                        <div
                                            className={`d-inline-block p-2 rounded ${
                                                message.sender.id === currentUser.userId
                                                    ? 'bg-primary text-white'
                                                    : 'bg-light'
                                            }`}
                                        >
                                            <div>{message.content}</div>
                                            <small className="text-muted">
                                                {message.sender.name} - {formatTimestamp(message.timestamp)}
                                            </small>
                                        </div>
                                    </div>
                                ))}
                            </Card.Body>
                            <Card.Footer>
                                <Form onSubmit={sendMessage}>
                                    <Row>
                                        <Col>
                                            <Form.Control
                                                type="text"
                                                placeholder="Type a message..."
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                            />
                                        </Col>
                                        <Col xs="auto">
                                            <Button type="submit" variant="primary">
                                                Send
                                            </Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </Card.Footer>
                        </Card>
                    ) : (
                        <Card>
                            <Card.Body className="text-center">
                                Select a chat room to start messaging
                            </Card.Body>
                        </Card>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default ChatScreen; 