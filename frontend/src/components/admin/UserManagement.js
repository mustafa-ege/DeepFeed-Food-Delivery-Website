import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert, Badge, Spinner, InputGroup, Tooltip, OverlayTrigger } from 'react-bootstrap';
import { FaEdit, FaTrash, FaUserPlus, FaBan, FaUnlock, FaInfoCircle, FaMotorcycle, FaUtensils, FaShoppingBag, FaSearch } from 'react-icons/fa';
import axios from 'axios';

// Add custom styles for the user table
const tableStyles = {
  truncate: {
    maxWidth: '100%',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  actionButton: {
    padding: '0.25rem 0.5rem',
    fontSize: '0.75rem'
  },
  actionButtonsContainer: {
    display: 'flex',
    flexWrap: 'nowrap',
    gap: '4px'
  },
  tooltip: {
    fontSize: '14px',
    padding: '8px 12px'
  },
  pageHeader: {
    marginBottom: '1.5rem',
    padding: '0',
    width: '100%'
  },
  pageTitle: {
    fontSize: '1.75rem',
    fontWeight: '600',
    marginBottom: '0.5rem',
    width: '100%'
  },
  pageDescription: {
    fontSize: '0.875rem',
    color: '#6c757d',
    marginBottom: '1.5rem',
    width: '100%'
  },
  contentContainer: {
    padding: '0 1.5rem', // Add horizontal spacing
    maxWidth: '1600px', // Limit maximum width
    margin: '0 auto' // Center the content
  }
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Filter and search states
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('username'); // 'username' or 'email'
  
  // Modal states
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form states
  const [currentUser, setCurrentUser] = useState({
    id: null,
    name: '',
    username: '',
    email: '',
    role: 'CUSTOMER',
    password: '',
    phoneNumber: '',
    address: ''
  });
  
  // Contact info
  const [contactInfo, setContactInfo] = useState(null);
  const [loadingContactInfo, setLoadingContactInfo] = useState(false);
  
  // Validation state
  const [validated, setValidated] = useState(false);

  // Ban functionality states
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
      password: '',
      phoneNumber: '',
      address: ''
    });
    setIsEditing(false);
    setValidated(false);
    setShowAddEditModal(true);
  };

  const handleEditUser = async (user) => {
    setCurrentUser({
      ...user,
      password: '', // Don't include the password hash when editing
      phoneNumber: '',
      address: ''
    });
    setIsEditing(true);
    setValidated(false);
    
    // Fetch contact information based on user role
    try {
      switch (user.role) {
        case 'COURIER':
          try {
            const courierResponse = await axios.get(`/api/admin/courier/by-user/${user.id}`);
            setCurrentUser(prevState => ({
              ...prevState,
              phoneNumber: courierResponse.data.phoneNumber || ''
            }));
          } catch (err) {
            console.error('Error fetching courier data:', err);
          }
          break;
        case 'CUSTOMER':
          try {
            const customerResponse = await axios.get(`/api/customers/by-user/${user.id}`);
            setCurrentUser(prevState => ({
              ...prevState,
              address: customerResponse.data.address || ''
            }));
          } catch (err) {
            console.error('Error fetching customer data:', err);
          }
          break;
        case 'RESTAURANT_OWNER':
          try {
            const ownerResponse = await axios.get(`/api/restaurant-owners/by-user/${user.id}`);
            setCurrentUser(prevState => ({
              ...prevState,
              phoneNumber: ownerResponse.data.phoneNumber || '',
              address: ownerResponse.data.address || ''
            }));
          } catch (err) {
            console.error('Error fetching restaurant owner data:', err);
          }
          break;
        default:
          // No special handling for ADMIN
          break;
      }
    } catch (err) {
      console.error('Error fetching contact info:', err);
    }
    
    setShowAddEditModal(true);
  };

  const handleDeleteUser = (user) => {
    setCurrentUser(user);
    setShowDeleteModal(true);
  };

  const handleViewDetails = async (user) => {
    setCurrentUser(user);
    setLoadingContactInfo(true);
    setContactInfo(null);
    setShowDetailsModal(true);
    
    try {
      // Fetch contact info based on user role
      switch (user.role) {
        case 'COURIER':
          try {
            const courierResponse = await axios.get(`/api/admin/courier/by-user/${user.id}`);
            setContactInfo({
              phoneNumber: courierResponse.data.phoneNumber || 'Not provided',
              address: 'N/A (Courier)'
            });
          } catch (err) {
            setContactInfo({
              error: "No contact information available for this courier."
            });
          }
          break;
        case 'CUSTOMER':
          try {
            const customerResponse = await axios.get(`/api/customers/by-user/${user.id}`);
            setContactInfo({
              phoneNumber: 'Not available',
              address: customerResponse.data.address || 'No address provided'
            });
          } catch (err) {
            setContactInfo({
              error: "No contact information available for this customer."
            });
          }
          break;
        case 'RESTAURANT_OWNER':
          try {
            const ownerResponse = await axios.get(`/api/restaurant-owners/by-user/${user.id}`);
            setContactInfo({
              phoneNumber: ownerResponse.data.phoneNumber || 'Not provided',
              address: ownerResponse.data.address || 'No address provided'
            });
          } catch (err) {
            setContactInfo({
              error: "No contact information available for this restaurant owner."
            });
          }
          break;
        default:
          setContactInfo({
            phoneNumber: 'N/A',
            address: 'N/A'
          });
      }
    } catch (err) {
      console.error(`Error fetching contact info for ${user.role}:`, err);
      setContactInfo({ error: `Unable to load contact information.` });
    } finally {
      setLoadingContactInfo(false);
    }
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
          username: currentUser.username,
          phoneNumber: currentUser.phoneNumber || '',
          address: currentUser.address || '',
          // Note: role is not included in updates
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
          phoneNumber: currentUser.phoneNumber || '',
          address: currentUser.address || '',
          passwordHash: currentUser.password,
          createdAt: new Date().toISOString()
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

  const handleCloseModal = () => {
    setShowAddEditModal(false);
    setValidated(false);
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
  };
  
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };
  
  const handleSearchByChange = (e) => {
    setSearchBy(e.target.value);
  };

  // Filter and search users
  const filteredAndSearchedUsers = users.filter(user => {
    // First apply role filter
    const roleMatches = roleFilter === 'ALL' || user.role === roleFilter;
    
    // Then apply search term if provided
    if (!searchTerm.trim()) {
      return roleMatches;
    }
    
    const term = searchTerm.toLowerCase();
    if (searchBy === 'username') {
      return roleMatches && user.username.toLowerCase().includes(term);
    } else if (searchBy === 'email') {
      return roleMatches && user.email.toLowerCase().includes(term);
    }
    
    return roleMatches;
  });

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

  // Get role icon
  const getRoleIcon = (role) => {
    switch (role) {
      case 'ADMIN': return <FaInfoCircle className="me-1" />;
      case 'RESTAURANT_OWNER': return <FaUtensils className="me-1" />;
      case 'COURIER': return <FaMotorcycle className="me-1" />;
      case 'CUSTOMER': return <FaShoppingBag className="me-1" />;
      default: return null;
    }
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

  // Render contact information in the details modal
  const renderContactInfo = () => {
    if (loadingContactInfo) {
      return (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading contact information...</p>
        </div>
      );
    }

    if (!contactInfo) {
      return <Alert variant="info">No contact information available.</Alert>;
    }

    if (contactInfo.error) {
      return <Alert variant="warning">{contactInfo.error}</Alert>;
    }

    return (
      <Card>
        <Card.Body>
          <Row>
            <Col>
              <p><strong>Phone Number:</strong> {contactInfo.phoneNumber}</p>
              <p><strong>Address:</strong> {contactInfo.address}</p>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    );
  };

  // Helper function to create action buttons with tooltips
  const ActionButton = ({ variant, icon, tooltip, onClick }) => (
    <OverlayTrigger
      placement="top"
      overlay={
        <Tooltip id={`tooltip-${tooltip.toLowerCase().replace(/\s/g, '-')}`} style={tableStyles.tooltip}>
          <strong>{tooltip}</strong>
        </Tooltip>
      }
    >
      <Button 
        variant={`outline-${variant}`} 
        size="sm" 
        style={tableStyles.actionButton}
        onClick={onClick}
      >
        {icon}
      </Button>
    </OverlayTrigger>
  );

  return (
    <Container fluid className="p-3">
      <div style={tableStyles.contentContainer}>
        {/* Main heading with consistent styling */}
        <div style={tableStyles.pageHeader}>
          <h2 style={tableStyles.pageTitle}>User Management</h2>
          <p style={tableStyles.pageDescription}>
            Manage user accounts including customers, restaurant owners, couriers, and administrators. 
            Note: User roles cannot be changed after creation to maintain data integrity across the system.
          </p>
        </div>
        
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
        
        {/* Filters and search */}
        <div className="w-100 mb-4">
          <Card>
            <Card.Body>
              <Row className="align-items-end">
                <Col md={3}>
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
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Search Users</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                      <Form.Select 
                        value={searchBy}
                        onChange={handleSearchByChange}
                        style={{ maxWidth: '130px' }}
                      >
                        <option value="username">Username</option>
                        <option value="email">Email</option>
                      </Form.Select>
                      <InputGroup.Text>
                        <FaSearch />
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={3} className="text-md-end mt-3 mt-md-0">
                  <Button variant="primary" onClick={handleAddUser}>
                    <FaUserPlus className="me-2" />
                    Add New User
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </div>
        
        {/* Users table */}
        <div className="w-100">
          <Card>
            <Card.Body>
              {loading ? (
                <div className="text-center p-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : filteredAndSearchedUsers.length > 0 ? (
                <div className="table-responsive">
                  <Table responsive hover className="user-table">
                    <colgroup>
                      <col style={{ width: '5%' }} /> {/* ID */}
                      <col style={{ width: '15%' }} /> {/* Name */}
                      <col style={{ width: '15%' }} /> {/* Username */}
                      <col style={{ width: '20%' }} /> {/* Email */}
                      <col style={{ width: '10%' }} /> {/* Role */}
                      <col style={{ width: '15%' }} /> {/* Ban Status */}
                      <col style={{ width: '10%' }} /> {/* Created */}
                      <col style={{ width: '10%' }} /> {/* Actions */}
                    </colgroup>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Ban Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAndSearchedUsers.map(user => (
                        <tr key={user.id} className={user.banned ? "table-warning" : ""}>
                          <td>{user.id}</td>
                          <td>
                            <div style={tableStyles.truncate} title={user.name}>
                              {user.name}
                            </div>
                          </td>
                          <td>
                            <div style={tableStyles.truncate} title={user.username}>
                              {user.username}
                            </div>
                          </td>
                          <td>
                            <div style={tableStyles.truncate} title={user.email}>
                              {user.email}
                            </div>
                          </td>
                          <td>
                            <Badge bg={getRoleBadgeVariant(user.role)}>
                              {getRoleIcon(user.role)} {formatRole(user.role)}
                            </Badge>
                          </td>
                          <td>
                            {formatBanStatus(user)}
                            {user.banned && (
                              <div className="small text-muted mt-1" style={tableStyles.truncate} title={user.banReason || "No reason provided"}>
                                Reason: {user.banReason || "No reason provided"}
                              </div>
                            )}
                          </td>
                          <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td>
                            <div style={tableStyles.actionButtonsContainer}>
                              <ActionButton 
                                variant="info" 
                                icon={<FaInfoCircle />} 
                                tooltip="View User Details" 
                                onClick={() => handleViewDetails(user)} 
                              />
                              <ActionButton 
                                variant="primary" 
                                icon={<FaEdit />} 
                                tooltip="Edit User" 
                                onClick={() => handleEditUser(user)} 
                              />
                              {user.banned ? (
                                <ActionButton 
                                  variant="success" 
                                  icon={<FaUnlock />} 
                                  tooltip="Unban User" 
                                  onClick={() => handleUnbanUser(user)} 
                                />
                              ) : (
                                <ActionButton 
                                  variant="warning" 
                                  icon={<FaBan />} 
                                  tooltip="Ban User" 
                                  onClick={() => handleBanUser(user)} 
                                />
                              )}
                              <ActionButton 
                                variant="danger" 
                                icon={<FaTrash />} 
                                tooltip="Delete User" 
                                onClick={() => handleDeleteUser(user)} 
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center p-5">
                  <p className="text-muted">No users found</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
      
      {/* Add/Edit User Modal */}
      <Modal show={showAddEditModal} onHide={handleCloseModal} backdrop="static" size="lg">
        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{isEditing ? 'Edit User' : 'Add New User'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {/* First row: Name and Email */}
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
                  {validated && (
                    <Form.Control.Feedback type="invalid">
                      Name is required
                    </Form.Control.Feedback>
                  )}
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
                  {validated && (
                    <Form.Control.Feedback type="invalid">
                      Valid email is required
                    </Form.Control.Feedback>
                  )}
                </Form.Group>
              </Col>
            </Row>
            
            {/* Second row: Username and Password */}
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
                  />
                  {validated && (
                    <Form.Control.Feedback type="invalid">
                      Username is required
                    </Form.Control.Feedback>
                  )}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>{isEditing ? 'New Password (leave blank to keep current)' : 'Password'}</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={currentUser.password}
                    onChange={handleInputChange}
                    required={!isEditing} // Only required for new users
                  />
                  {validated && !isEditing && (
                    <Form.Control.Feedback type="invalid">
                      Password is required
                    </Form.Control.Feedback>
                  )}
                  {isEditing && (
                    <Form.Text className="text-muted">
                      Only set a new password if the user has explicitly requested.
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
            </Row>
            
            {/* Third row: Phone Number and Address */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="phoneNumber"
                    value={currentUser.phoneNumber || ''}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    type="text"
                    name="address"
                    value={currentUser.address || ''}
                    onChange={handleInputChange}
                    placeholder="Enter address"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            {/* Only show Role selector if creating a new user */}
            {!isEditing && (
              <Row>
                <Col md={12}>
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
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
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
      
      {/* View Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {getRoleIcon(currentUser.role)} {currentUser.name} - User Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="mb-4">
            <Col md={6}>
              <p><strong>User ID:</strong> {currentUser.id}</p>
              <p><strong>Username:</strong> {currentUser.username}</p>
              <p><strong>Email:</strong> {currentUser.email}</p>
            </Col>
            <Col md={6}>
              <p><strong>Role:</strong> <Badge bg={getRoleBadgeVariant(currentUser.role)}>{formatRole(currentUser.role)}</Badge></p>
              <p><strong>Created:</strong> {currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleString() : 'N/A'}</p>
              <p><strong>Status:</strong> {currentUser.banned ? 
                <Badge bg="danger">Banned</Badge> : 
                <Badge bg="success">Active</Badge>
              }</p>
            </Col>
          </Row>
          
          <hr />
          
          <h5 className="mb-3">Contact Information</h5>
          {renderContactInfo()}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            setShowDetailsModal(false);
            handleEditUser(currentUser);
          }}>
            Edit User
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserManagement; 