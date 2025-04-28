import React, { useState, useEffect, useContext, forwardRef, useImperativeHandle } from 'react';
import { Badge, Nav } from 'react-bootstrap';
import { FaComments } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';

const ChatIcon = forwardRef(({ initialUnread = 0 }, ref) => {
    const [unreadCount, setUnreadCount] = useState(initialUnread);
    const { currentUser } = useContext(AuthContext);
    const navigate = useNavigate();

    useImperativeHandle(ref, () => ({
        setUnreadCount
    }));

    useEffect(() => {
        const fetchUnreadCount = async () => {
            if (currentUser) {
                try {
                    const response = await axios.get(`/api/chat/unread/count/${currentUser.userId}`);
                    setUnreadCount(response.data);
                } catch (error) {
                    console.error('Error fetching unread message count:', error);
                }
            }
        };

        fetchUnreadCount();
        // Refresh unread count every 30 seconds
        const interval = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(interval);
    }, [currentUser]);

    const handleClick = () => {
        navigate('/chat');
    };

    return (
        <Nav.Link onClick={handleClick} className="position-relative">
            <FaComments size={20} />
            {unreadCount > 0 && (
                <Badge
                    bg="danger"
                    className="position-absolute"
                    style={{
                        top: '-8px',
                        right: '-8px',
                        fontSize: '0.7rem',
                        padding: '0.25rem 0.5rem'
                    }}
                >
                    {unreadCount}
                </Badge>
            )}
        </Nav.Link>
    );
});

export default ChatIcon; 