import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert, Badge } from 'react-bootstrap';
import { FaEdit, FaTrash, FaUserPlus, FaKey, FaBan, FaUnlock } from 'react-icons/fa';
import axios from 'axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Filter states
  const [roleFilter, setRoleFilter] = useState('ALL');
  
  // Modal states
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form states
  const [currentUser, setCurrentUser] = useState({
    id: null,
    name: '',
    username: '',
    email: '',
    role: 'CUSTOMER',
    password: ''
  });
  
  // Password reset state
  const [newPassword, setNewPassword] = useState('');
  
  // Validation state
  const [validated, setValidated] = useState(false);

  // Add new state variables for ban functionality
  const [banReason, setBanReason] = useState('');
  const [banUntilDate, setBanUntilDate] = useState(new Date(new Date().setDate(new Date().getDate() + 30))); // Default 30 days
  const [isPermanentBan, setIsPermanentBan] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setCurrentUser({
      id: null,
      name: '',
      username: '',
      email: '',
      role: 'CUSTOMER',
      password: ''
    });
    setIsEditing(false);
    setValidated(false);
    setShowAddEditModal(true);
  };

  const handleEditUser = (user) => {
    setCurrentUser({
      ...user,
      password: '' // Don't include the password hash when editing
    });
    setIsEditing(true);
    setValidated(false);
    setShowAddEditModal(true);
  };

  const handleDeleteUser = (user) => {
    setCurrentUser(user);
    setShowDeleteModal(true);
  };

  const handleResetPassword = (user) => {
    setCurrentUser(user);
    setNewPassword('');
    setShowPasswordModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentUser({ ...currentUser, [name]: value });
  };

  const handleSubmit = async (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    
    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    
    setLoading(true);
    try {
      if (isEditing) {
        // Update existing user
        const updateData = {
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role
        };
        
        if (currentUser.password) {
          updateData.password = currentUser.password;
        }
        
        await axios.put(`/api/users/${currentUser.id}`, updateData);
        setSuccessMessage('User updated successfully!');
      } else {
        // Create new user with correct structure
        const userData = {
          name: currentUser.name,
          username: currentUser.username,
          email: currentUser.email,
          role: currentUser.role,
          passwordHash: currentUser.password, // Make sure backend handles this correctly
          createdAt: new Date().toISOString() // Add current timestamp
        };
        
        await axios.post('/api/users', userData);
        setSuccessMessage('User created successfully!');
      }
      
      setShowAddEditModal(false);
      fetchUsers();
    } catch (err) {
      console.error('Error saving user:', err);
      setError('Failed to save user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      await axios.delete(`/api/users/${currentUser.id}`);
      setSuccessMessage('User deleted successfully!');
      setShowDeleteModal(false);
      fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('Failed to delete user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordResetConfirm = async () => {
    setLoading(true);
    try {
      await axios.patch(`/api/users/${currentUser.id}/reset-password`, newPassword);
      setSuccessMessage('Password reset successfully!');
      setShowPasswordModal(false);
    } catch (err) {
      console.error('Error resetting password:', err);
      setError('Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = (user) => {
    setCurrentUser(user);
    setBanReason('');
    setBanUntilDate(new Date(new Date().setDate(new Date().getDate() + 30))); // Default 30 days
    setIsPermanentBan(false);
    setShowBanModal(true);
  };

  const handleUnbanUser = async (user) => {
    setLoading(true);
    try {
      await axios.post(`/api/users/${user.id}/unban`);
      setSuccessMessage(`User ${user.name} has been unbanned.`);
      fetchUsers();
    } catch (err) {
      console.error('Error unbanning user:', err);
      setError('Failed to unban user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBanConfirm = async () => {
    setLoading(true);
    try {
      const banData = {
        reason: banReason,
        permanent: isPermanentBan
      };
      
      // Only include until date if not a permanent ban
      if (!isPermanentBan && banUntilDate) {
        banData.until = banUntilDate.toISOString().slice(0, 19).replace('T', ' ');
      }
      
      await axios.post(`/api/users/${currentUser.id}/ban`, banData);
      setSuccessMessage(`User ${currentUser.name} has been banned.`);
      setShowBanModal(false);
      fetchUsers();
    } catch (err) {
      console.error('Error banning user:', err);
      setError('Failed to ban user. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
  };

  // Filter users based on selected role
  const filteredUsers = roleFilter === 'ALL' 
    ? users 
    : users.filter(user => user.role === roleFilter);

  // Get role badge variant
  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'RESTAURANT_OWNER': return 'primary';
      case 'COURIER': return 'warning';
      case 'CUSTOMER': return 'success';
      default: return 'secondary';
    }
  };

  // Format role for display
  const formatRole = (role) => {
    return role.replace('_', ' ').toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Format ban status for display
  const formatBanStatus = (user) => {
    if (!user.banned) return null;
    
    if (!user.bannedUntil) {
      return <Badge bg="danger">Permanently Banned</Badge>;
    }
    
    const now = new Date();
    const banEnd = new Date(user.bannedUntil);
    
    if (now > banEnd) {
      return <Badge bg="secondary">Ban Expired</Badge>;
    }
    
    // Calculate days remaining
    const daysRemaining = Math.ceil((banEnd - now) / (1000 * 60 * 60 * 24));
    return <Badge bg="warning" text="dark">Banned: {daysRemaining} days remaining</Badge>;
  };

  return (
    <Container className="mt-4">
      {/* Main heading */}
      <h2 className="mb-4">User Management</h2>
      <p className="text-muted mb-4">Manage user accounts including customers, restaurant owners, couriers, and administrators.</p>
      
      {/* Success and error messages */}
      {successMessage && (
        <Alert variant="success" onClose={() => setSuccessMessage('')} dismissible>
          {successMessage}
        </Alert>
      )}
      
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}
      
      {/* Filters and action buttons */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Filter by Role</Form.Label>
                <Form.Select value={roleFilter} onChange={handleRoleFilter}>
                  <option value="ALL">All Users</option>
                  <option value="CUSTOMER">Customers</option>
                  <option value="RESTAURANT_OWNER">Restaurant Owners</option>
                  <option value="COURIER">Couriers</option>
                  <option value="ADMIN">Administrators</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6} className="text-md-end mt-3 mt-md-0">
              <Button variant="primary" onClick={handleAddUser}>
                <FaUserPlus className="me-2" />
                Add New User
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Users table */}
      <Card>
        <Card.Body>
          {loading ? (
            <div className="text-center p-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : filteredUsers.length > 0 ? (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id} className={user.banned ? "table-warning" : ""}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <Badge bg={getRoleBadgeVariant(user.role)}>
                        {formatRole(user.role)}
                      </Badge>
                    </td>
                    <td>
                      {formatBanStatus(user)}
                      {user.banned && (
                        <div className="small text-muted mt-1">
                          Reason: {user.banReason || "No reason provided"}
                        </div>
                      )}
                    </td>
                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-1 mb-1" onClick={() => handleEditUser(user)}>
                        <FaEdit /> Edit
                      </Button>
                      <Button variant="outline-secondary" size="sm" className="me-1 mb-1" onClick={() => handleResetPassword(user)}>
                        <FaKey /> Reset Password
                      </Button>
                      {user.banned ? (
                        <Button variant="outline-success" size="sm" className="me-1 mb-1" onClick={() => handleUnbanUser(user)}>
                          <FaUnlock /> Unban
                        </Button>
                      ) : (
                        <Button variant="outline-warning" size="sm" className="me-1 mb-1" onClick={() => handleBanUser(user)}>
                          <FaBan /> Ban
                        </Button>
                      )}
                      <Button variant="outline-danger" size="sm" className="mb-1" onClick={() => handleDeleteUser(user)}>
                        <FaTrash /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center p-5">
              <p className="text-muted">No users found</p>
            </div>
          )}
        </Card.Body>
      </Card>
      
      {/* Add/Edit User Modal */}
      <Modal show={showAddEditModal} onHide={() => setShowAddEditModal(false)} backdrop="static" size="lg">
        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? 'Edit User' : 'Add New User'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={currentUser.name}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Name is required
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={currentUser.email}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Valid email is required
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={currentUser.username}
                    onChange={handleInputChange}
                    required
                    disabled={isEditing} // Can't change username when editing
                  />
                  <Form.Control.Feedback type="invalid">
                    Username is required
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    name="role"
                    value={currentUser.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                    <option value="COURIER">Courier</option>
                    <option value="ADMIN">Administrator</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>{isEditing ? 'New Password (leave blank to keep current)' : 'Password'}</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={currentUser.password}
                onChange={handleInputChange}
                required={!isEditing} // Only required for new users
              />
              <Form.Control.Feedback type="invalid">
                Password is required
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save User'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete the user <strong>{currentUser.name}</strong>?</p>
          <p className="text-danger">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete User'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Password Reset Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Reset Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Enter a new password for <strong>{currentUser.name}</strong>:</p>
          <Form.Group>
            <Form.Label>New Password</Form.Label>
            <Form.Control
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPasswordModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handlePasswordResetConfirm} 
            disabled={loading || !newPassword}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Ban User Modal */}
      <Modal show={showBanModal} onHide={() => setShowBanModal(false)} backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Ban User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>You are about to ban user <strong>{currentUser.name}</strong>.</p>
          
          <Form.Group className="mb-3">
            <Form.Label>Ban Reason</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              required
              placeholder="Provide a reason for the ban..."
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              id="permanent-ban-check"
              label="Permanent Ban"
              checked={isPermanentBan}
              onChange={(e) => setIsPermanentBan(e.target.checked)}
            />
          </Form.Group>
          
          {!isPermanentBan && (
            <Form.Group className="mb-3">
              <Form.Label>Ban Until</Form.Label>
              <br />
              <Form.Control
                type="datetime-local"
                value={banUntilDate ? banUntilDate.toISOString().slice(0, 16) : ''}
                onChange={(e) => setBanUntilDate(e.target.value ? new Date(e.target.value) : null)}
                min={new Date().toISOString().slice(0, 16)}
              />
            </Form.Group>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBanModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleBanConfirm} 
            disabled={loading || !banReason}
          >
            {loading ? 'Processing...' : 'Ban User'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserManagement; 