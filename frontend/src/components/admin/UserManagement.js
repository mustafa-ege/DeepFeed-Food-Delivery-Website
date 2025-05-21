import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert, Badge, Spinner, InputGroup, Tooltip, OverlayTrigger, Nav } from 'react-bootstrap';
import { FaEdit, FaTrash, FaUserPlus, FaBan, FaUnlock, FaInfoCircle, FaMotorcycle, FaUtensils, FaShoppingBag, FaSearch, FaCheck, FaTimes, FaQuestionCircle } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from './AdminLayout';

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
    fontSize: '0.75rem',
    width: '28px',  // Fixed width for all buttons
    height: '28px', // Fixed height for all buttons
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionButtonsContainer: {
    display: 'flex',
    flexWrap: 'nowrap',
    gap: '4px',
    minHeight: '38px', // Ensure consistent height
    alignItems: 'center',
    justifyContent: 'flex-start'
  },
  tooltip: {
    fontSize: '14px',
    padding: '8px 12px',
    pointerEvents: 'none' // Prevent tooltip from interfering with mouse events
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
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('all-users');
  
  // Filter and search states
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('username'); // 'username' or 'email'
  
  // Modal states
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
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
  
  // Rejection reason
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Contact info
  const [contactInfo, setContactInfo] = useState(null);
  const [loadingContactInfo, setLoadingContactInfo] = useState(false);
  
  // Validation state
  const [validated, setValidated] = useState(false);

  // Ban functionality states
  const [banReason, setBanReason] = useState('');
  const [banUntilDate, setBanUntilDate] = useState(new Date(new Date().setDate(new Date().getDate() + 30))); // Default 30 days
  const [isPermanentBan, setIsPermanentBan] = useState(false);
  
  // State to track if we need to refresh details after edit
  const [refreshDetailsAfterEdit, setRefreshDetailsAfterEdit] = useState(false);

  // Add state for "Needs More Info" modal
  const [showMoreInfoModal, setShowMoreInfoModal] = useState(false);
  const [moreInfoMessage, setMoreInfoMessage] = useState('');

  useEffect(() => {
    if (activeTab === 'all-users') {
      fetchUsers();
    } else if (activeTab === 'pending-approvals') {
      fetchPendingUsers();
    }
  }, [activeTab]);

  // Effect to handle refreshing details after edit
  useEffect(() => {
    if (refreshDetailsAfterEdit && !showAddEditModal && showDetailsModal) {
      // If we just finished editing and returned to details view
      handleViewDetails(currentUser);
      setRefreshDetailsAfterEdit(false);
    }
  }, [refreshDetailsAfterEdit, showAddEditModal, showDetailsModal]);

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
  
  const fetchPendingUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/users/pending-approval');
      setPendingUsers(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching pending users:', err);
      setError('Failed to load pending approval users. Please try again.');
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
      // Always fetch fresh user data to ensure we have up-to-date information
      const freshUserResponse = await axios.get(`/api/users/${user.id}`);
      const freshUser = freshUserResponse.data;
      
      // Update the current user with fresh data
      setCurrentUser(freshUser);
      
      // Skip contact info fetch for admins
      if (freshUser.role === 'ADMIN') {
        setContactInfo({});
        setLoadingContactInfo(false);
        return;
      }
      
      // Fetch contact info based on user role
      switch (freshUser.role) {
        case 'COURIER':
          try {
            const courierResponse = await axios.get(`/api/admin/courier/by-user/${freshUser.id}`);
            setContactInfo({
              phoneNumber: courierResponse.data.phoneNumber || 'Not provided',
              // Couriers don't have addresses
            });
          } catch (err) {
            setContactInfo({
              error: "No contact information available for this courier."
            });
          }
          break;
        case 'CUSTOMER':
          try {
            const customerResponse = await axios.get(`/api/customers/by-user/${freshUser.id}`);
            setContactInfo({
              phoneNumber: customerResponse.data.phoneNumber || 'Not provided',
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
            const ownerResponse = await axios.get(`/api/restaurant-owners/by-user/${freshUser.id}`);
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
          // No contact info for ADMIN
          setContactInfo({});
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
    
    // Handle role changes for new users
    if (name === 'role' && !isEditing) {
      const updatedUser = { ...currentUser, [name]: value };
      
      // Clear phone number if not applicable for new role
      if (!isPhoneNumberApplicable(value)) {
        updatedUser.phoneNumber = '';
      }
      
      // Clear address if not applicable for new role
      if (!isAddressApplicable(value)) {
        updatedUser.address = '';
      }
      
      setCurrentUser(updatedUser);
    } else {
      setCurrentUser({ ...currentUser, [name]: value });
    }
  };

  // Show/hide appropriate fields based on user role when creating a new user
  const isPhoneNumberApplicable = (role) => {
    return role === 'CUSTOMER' || role === 'RESTAURANT_OWNER' || role === 'COURIER';
  };

  const isAddressApplicable = (role) => {
    return role === 'CUSTOMER' || role === 'RESTAURANT_OWNER';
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
      console.log('Starting user update/creation process...');
      if (isEditing) {
        // Update existing user
        const updateData = {
          name: currentUser.name,
          email: currentUser.email,
          username: currentUser.username,
          // Note: role is not included in updates
        };
        
        if (currentUser.password) {
          updateData.password = currentUser.password;
        }
        
        console.log('Updating basic user data:', updateData);
        // Step 1: Update basic user info
        const userResponse = await axios.put(`/api/users/${currentUser.id}`, updateData);
        
        // Step 2: Update role-specific data
        try {
          console.log('Updating role-specific data for role:', currentUser.role);
          switch (currentUser.role) {
            case 'CUSTOMER':
              // Get customer ID first
              console.log('Getting customer data for user ID:', currentUser.id);
              const customerResponse = await axios.get(`/api/customers/by-user/${currentUser.id}`);
              console.log('Customer data received:', customerResponse.data);
              const customerId = customerResponse.data.id;
              
              // Update customer address
              console.log('Updating customer address to:', currentUser.address);
              const customerUpdateResponse = await axios({
                method: 'PATCH',
                url: `/api/customers/${customerId}/address`,
                params: {
                  newAddress: currentUser.address || ''
                }
              });
              console.log('Customer address update response:', customerUpdateResponse.data);
              
              // Note: The phoneNumber update needs a proper endpoint in the backend
              // which currently doesn't exist. For now, we'll update the local data
              // but the actual phone number in the database won't be modified until
              // a proper endpoint is added to CustomerController
              console.log('Note: Customer phone number update requires backend endpoint');
              
              break;
              
            case 'RESTAURANT_OWNER':
              // Get restaurant owner ID first
              console.log('Getting restaurant owner data for user ID:', currentUser.id);
              const ownerResponse = await axios.get(`/api/restaurant-owners/by-user/${currentUser.id}`);
              console.log('Restaurant owner data received:', ownerResponse.data);
              const ownerId = ownerResponse.data.ownerId;
              // Then update owner details
              console.log('Updating restaurant owner details. Phone:', currentUser.phoneNumber, 'Address:', currentUser.address);
              const ownerUpdateResponse = await axios({
                method: 'PUT',
                url: `/api/restaurant-owners/${ownerId}`,
                params: {
                  phoneNumber: currentUser.phoneNumber || '',
                  address: currentUser.address || ''
                }
              });
              console.log('Restaurant owner update response:', ownerUpdateResponse.data);
              break;
              
            case 'COURIER':
              // Get courier ID first
              console.log('Getting courier data for user ID:', currentUser.id);
              const courierResponse = await axios.get(`/api/admin/courier/by-user/${currentUser.id}`);
              console.log('Courier data received:', courierResponse.data);
              const courier = courierResponse.data;
              // Then update courier
              courier.phoneNumber = currentUser.phoneNumber || '';
              console.log('Updating courier with data:', courier);
              const courierUpdateResponse = await axios.put(`/api/admin/courier/${courier.id}`, courier);
              console.log('Courier update response:', courierUpdateResponse.data);
              break;
              
            default:
              // No special handling needed for ADMIN
              console.log('No role-specific update needed for ADMIN role');
              break;
          }
        } catch (roleErr) {
          console.error('Error updating role-specific data:', roleErr);
          if (roleErr.response) {
            console.error('Response data:', roleErr.response.data);
            console.error('Response status:', roleErr.response.status);
          }
          // Continue execution even if role-specific update fails
        }
        
        // Update the users array in place to avoid a full reload
        setUsers(prevUsers => 
          prevUsers.map(u => u.id === currentUser.id ? { 
            ...u, 
            name: currentUser.name,
            email: currentUser.email,
            username: currentUser.username
          } : u)
        );
        
        setSuccessMessage('User updated successfully!');
      } else {
        // Create new user with correct structure
        const userData = {
          name: currentUser.name,
          username: currentUser.username,
          email: currentUser.email,
          role: currentUser.role,
          passwordHash: currentUser.password,
          createdAt: new Date().toISOString()
        };
        
        const response = await axios.post('/api/users', userData);
        const newUserId = response.data.id;
        
        // Create role-specific data for the new user
        try {
          switch (currentUser.role) {
            case 'CUSTOMER':
              console.log('Registering customer for user ID:', newUserId);
              // Note: The current backend endpoint doesn't accept phoneNumber
              console.log('Note: phoneNumber param will be ignored by backend endpoint');
              const customerRegResponse = await axios({
                method: 'POST',
                url: `/api/customers/register`,
                params: {
                  userId: newUserId,
                  address: currentUser.address || ''
                  // phoneNumber parameter not supported by endpoint
                }
              });
              console.log('Customer registration response:', customerRegResponse.data);
              break;
              
            case 'RESTAURANT_OWNER':
              console.log('Registering restaurant owner for user ID:', newUserId);
              const ownerRegResponse = await axios({
                method: 'POST',
                url: `/api/restaurant-owners/register`,
                params: {
                  userId: newUserId,
                  phoneNumber: currentUser.phoneNumber || '',
                  address: currentUser.address || ''
                }
              });
              console.log('Restaurant owner registration response:', ownerRegResponse.data);
              break;
              
            case 'COURIER':
              // The courier will be created automatically with the user,
              // but we should update the phone number
              const courierResponse = await axios.get(`/api/admin/courier/by-user/${newUserId}`);
              if (courierResponse.data) {
                const courier = courierResponse.data;
                courier.phoneNumber = currentUser.phoneNumber || '';
                await axios.put(`/api/admin/courier/${courier.id}`, courier);
              }
              break;
              
            default:
              // No special handling needed for ADMIN
              break;
          }
        } catch (roleErr) {
          console.error('Error creating role-specific data:', roleErr);
          // Continue execution even if role-specific creation fails
        }
        
        setSuccessMessage('User created successfully!');
      }
      
      // Refresh only what's needed - we've already updated the users array
      if (isEditing) {
        // For edit operations, we've already updated the users array in place
        // If we're showing details, refresh the details view
        if (refreshDetailsAfterEdit) {
          try {
            const freshUserResponse = await axios.get(`/api/users/${currentUser.id}`);
            // Use the updated user for the details view
            setCurrentUser(freshUserResponse.data);
          } catch (err) {
            console.error('Error fetching updated user data:', err);
          }
        }
      } else {
        // For new users, we need to refresh the users list
        await fetchUsers();
      }
      
      setShowAddEditModal(false);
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
    
    // If we were editing and details modal was open before editing
    if (isEditing && showDetailsModal) {
      setRefreshDetailsAfterEdit(true);
    }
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
    // Check if user needs approval
    if (!user.approved && user.role !== 'CUSTOMER') {
      return <Badge bg="warning">Pending Approval</Badge>;
    }
    
    // Check if user needs more info
    if (user.needsMoreInfo) {
      return <Badge bg="info">Needs More Information</Badge>;
    }
    
    // Regular ban status handling
    if (!user.banned) {
      return <Badge bg="success">Active</Badge>;
    }
    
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

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString();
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

    // Show message for ADMIN users since they have no contact info
    if (currentUser.role === 'ADMIN') {
      return <Alert variant="info">No contact information for administrators.</Alert>;
    }

    return (
      <Card>
        <Card.Body>
          <Row>
            <Col>
              {/* Show phone number for CUSTOMER, RESTAURANT_OWNER, COURIER */}
              {(currentUser.role === 'CUSTOMER' || currentUser.role === 'RESTAURANT_OWNER' || currentUser.role === 'COURIER') && (
                <p><strong>Phone Number:</strong> {contactInfo.phoneNumber}</p>
              )}
              
              {/* Show address for CUSTOMER, RESTAURANT_OWNER */}
              {(currentUser.role === 'CUSTOMER' || currentUser.role === 'RESTAURANT_OWNER') && (
                <p><strong>Address:</strong> {contactInfo.address}</p>
              )}
              
              {/* If it's a courier, show a note about no address */}
              {currentUser.role === 'COURIER' && (
                <p className="text-muted"><em>Couriers don't have registered addresses</em></p>
              )}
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
      popperConfig={{
        modifiers: [
          {
            name: 'offset',
            options: {
              offset: [0, 8], // This helps prevent movement
            },
          },
          {
            name: 'preventOverflow',
            options: {
              boundary: document.body,
            },
          }
        ],
      }}
    >
      <Button 
        variant={`outline-${variant}`} 
        size="sm" 
        style={tableStyles.actionButton}
        onClick={onClick}
        className="action-btn"
      >
        {icon}
      </Button>
    </OverlayTrigger>
  );

  const handleApproveUser = async (user) => {
    try {
      await axios.post(`/api/admin/users/${user.id}/approve`);
      setSuccessMessage(`${user.name}'s account has been approved.`);
      fetchPendingUsers(); // Refresh the pending users list
    } catch (err) {
      console.error('Error approving user:', err);
      setError('Failed to approve user. Please try again.');
    }
  };
  
  const handleRejectUser = (user) => {
    setCurrentUser(user);
    setRejectionReason('');
    setShowRejectModal(true);
  };
  
  const handleRejectConfirm = async () => {
    try {
      await axios.post(`/api/admin/users/${currentUser.id}/reject`, null, {
        params: { reason: rejectionReason }
      });
      setSuccessMessage(`${currentUser.name}'s account has been rejected.`);
      setShowRejectModal(false);
      
      // Refresh both pending users and all users lists
      fetchPendingUsers();
      fetchUsers();
    } catch (err) {
      console.error('Error rejecting user:', err);
      setError('Failed to reject user. Please try again.');
    }
  };

  // Add handler functions for the "Needs More Info" option
  const handleNeedsMoreInfo = (user) => {
    setCurrentUser(user);
    setMoreInfoMessage('');
    setShowMoreInfoModal(true);
  };

  const handleMoreInfoConfirm = async () => {
    try {
      await axios.post(`/api/admin/users/${currentUser.id}/request-info`, null, {
        params: { message: moreInfoMessage }
      });
      setSuccessMessage(`Requested more information from ${currentUser.name}.`);
      setShowMoreInfoModal(false);
      
      // Refresh both pending users and all users lists
      fetchPendingUsers();
      fetchUsers();
    } catch (err) {
      console.error('Error requesting more info:', err);
      setError('Failed to request more information. Please try again.');
    }
  };

  return (
    <AdminLayout title="User Management">
      <style>
        {`
          .action-btn {
            position: relative;
            z-index: 1;
            width: 28px !important;
            height: 28px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important;
          }
          .action-btn:hover {
            z-index: 2;
          }
          td {
            vertical-align: middle;
          }
          .table-responsive {
            overflow-x: auto;
            transform: translateZ(0); /* Create a new stacking context */
          }
          .tooltip {
            pointer-events: none;
            z-index: 100;
          }
          .tooltip-inner {
            font-size: 14px;
            padding: 8px 12px;
          }
        `}
      </style>
      
      <div style={tableStyles.contentContainer}>
        {/* Main heading with consistent styling */}
        <div style={tableStyles.pageHeader}>
          <h2 style={tableStyles.pageTitle}>User Management</h2>
          <p style={tableStyles.pageDescription}>
            Manage user accounts including customers, restaurant owners, couriers, and administrators.           </p>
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
        
        {/* Navigation Tabs */}
        <Card className="mb-4">
          <Card.Header>
            <Nav variant="tabs">
              <Nav.Item>
                <Nav.Link 
                  active={activeTab === 'all-users'} 
                  onClick={() => setActiveTab('all-users')}
                >
                  All Users
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link 
                  active={activeTab === 'pending-approvals'} 
                  onClick={() => setActiveTab('pending-approvals')}
                >
                  Pending Approvals
                  {pendingUsers.length > 0 && (
                    <Badge bg="danger" className="ms-2">{pendingUsers.length}</Badge>
                  )}
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Card.Header>
          <Card.Body>
            {activeTab === 'all-users' && (
              <>
                {/* Filters and search */}
                <Row className="align-items-end g-3 mb-3">
                  <Col lg={3} md={4}>
                    <Form.Group className="mb-0">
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
                  <Col lg={6} md={5}>
                    <Form.Group className="mb-0">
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
                  <Col lg={3} md={3} className="text-end">
                    <Button variant="primary" onClick={handleAddUser}>
                      <FaUserPlus className="me-2" />
                      Add New User
                    </Button>
                  </Col>
                </Row>

                {/* Users table */}
                {loading ? (
                  <div className="text-center p-5">
                    <Spinner animation="border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </Spinner>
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
                          <tr key={user.id} className={user.banned ? "table-warning" : ""} style={{ height: '60px' }}>
                            <td style={tableStyles.truncate}>#{user.id}</td>
                            <td style={tableStyles.truncate}>{user.name}</td>
                            <td style={tableStyles.truncate}>{user.username}</td>
                            <td style={tableStyles.truncate}>{user.email}</td>
                            <td>
                              <Badge bg={getRoleBadgeVariant(user.role)}>
                                {getRoleIcon(user.role)} {formatRole(user.role)}
                              </Badge>
                            </td>
                            <td>{formatBanStatus(user)}</td>
                            <td>{formatDate(user.createdAt)}</td>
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
              </>
            )}
            
            {activeTab === 'pending-approvals' && (
              <>
                <h5 className="mb-3">Users Pending Approval</h5>
                {loading ? (
                  <div className="text-center p-5">
                    <Spinner animation="border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </Spinner>
                  </div>
                ) : pendingUsers.length > 0 ? (
                  <div className="table-responsive">
                    <Table responsive hover>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Registration Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingUsers.map(user => (
                          <tr key={user.id}>
                            <td>
                              {user.name}
                              {user.needsMoreInfo && (
                                <OverlayTrigger
                                  placement="top"
                                  overlay={
                                    <Tooltip id={`tooltip-requested-info-${user.id}`}>
                                      <strong>Requested Info:</strong> {user.requiredInfoMessage || 'Additional information required'}
                                    </Tooltip>
                                  }
                                >
                                  <Badge bg="info" className="ms-2">Info Requested</Badge>
                                </OverlayTrigger>
                              )}
                            </td>
                            <td>{user.username}</td>
                            <td>{user.email}</td>
                            <td>
                              <Badge bg={getRoleBadgeVariant(user.role)}>
                                {getRoleIcon(user.role)} {formatRole(user.role)}
                              </Badge>
                            </td>
                            <td>{formatDate(user.createdAt)}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '4px' }}>
                                <ActionButton 
                                  variant="primary" 
                                  icon={<FaInfoCircle />} 
                                  tooltip="View Details" 
                                  onClick={() => handleViewDetails(user)} 
                                />
                                
                                {/* Only show these buttons for users not needing more info */}
                                {!user.needsMoreInfo && (
                                  <>
                                    <ActionButton 
                                      variant="success" 
                                      icon={<FaCheck />} 
                                      tooltip="Approve" 
                                      onClick={() => handleApproveUser(user)} 
                                    />
                                    <ActionButton 
                                      variant="warning" 
                                      icon={<FaQuestionCircle />} 
                                      tooltip="Need More Info" 
                                      onClick={() => handleNeedsMoreInfo(user)} 
                                    />
                                    <ActionButton 
                                      variant="danger" 
                                      icon={<FaTimes />} 
                                      tooltip="Reject" 
                                      onClick={() => handleRejectUser(user)} 
                                    />
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <Alert variant="info">No pending approval requests at this time.</Alert>
                )}
              </>
            )}
          </Card.Body>
        </Card>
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
                    disabled={isEditing ? (currentUser.role === 'ADMIN') : !isPhoneNumberApplicable(currentUser.role)}
                  />
                  {isEditing && currentUser.role === 'ADMIN' && (
                    <Form.Text className="text-muted">
                      Admins don't have phone numbers
                    </Form.Text>
                  )}
                  {!isEditing && !isPhoneNumberApplicable(currentUser.role) && (
                    <Form.Text className="text-muted">
                      Admins don't have phone numbers
                    </Form.Text>
                  )}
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
                    disabled={isEditing ? (currentUser.role === 'ADMIN' || currentUser.role === 'COURIER') : !isAddressApplicable(currentUser.role)}
                  />
                  {isEditing && (currentUser.role === 'ADMIN' || currentUser.role === 'COURIER') && (
                    <Form.Text className="text-muted">
                      {currentUser.role === 'ADMIN' ? 'Admins' : 'Couriers'} don't have addresses
                    </Form.Text>
                  )}
                  {!isEditing && !isAddressApplicable(currentUser.role) && (
                    <Form.Text className="text-muted">
                      {currentUser.role === 'ADMIN' ? 'Admins' : 'Couriers'} don't have addresses
                    </Form.Text>
                  )}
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
                !currentUser.approved && currentUser.role !== 'CUSTOMER' ?
                <Badge bg="warning">Pending Approval</Badge> :
                currentUser.needsMoreInfo ?
                <Badge bg="info">Needs More Information</Badge> :
                <Badge bg="success">Active</Badge>
              }</p>
            </Col>
          </Row>
          
          {/* Add information about what was requested if applicable */}
          {currentUser.needsMoreInfo && currentUser.requiredInfoMessage && (
            <Alert variant="info" className="mb-4">
              <h6 className="alert-heading mb-2">Additional Information Requested:</h6>
              <p className="mb-0">{currentUser.requiredInfoMessage}</p>
            </Alert>
          )}
          
          <hr />
          
          <h5 className="mb-3">Contact Information</h5>
          {renderContactInfo()}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {currentUser.needsMoreInfo ? (
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-edit-disabled">
                  User has been asked to provide more information and cannot be edited.
                </Tooltip>
              }
            >
              <span className="d-inline-block">
                <Button 
                  variant="primary" 
                  disabled
                >
                  Edit User
                </Button>
              </span>
            </OverlayTrigger>
          ) : (
            <Button 
              variant="primary" 
              onClick={() => {
                // Set flag to refresh details after we come back
                setRefreshDetailsAfterEdit(true);
                setShowDetailsModal(false);
                handleEditUser(currentUser);
              }}
            >
              Edit User
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Reject Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject User Registration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>You are about to reject the registration request for <strong>{currentUser.name}</strong>.</p>
          <Form.Group className="mb-3">
            <Form.Label>Rejection Reason</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a reason for rejection"
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleRejectConfirm}
            disabled={!rejectionReason.trim()}
          >
            Reject Registration
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Needs More Info Modal */}
      <Modal show={showMoreInfoModal} onHide={() => setShowMoreInfoModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Request Additional Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Request additional information from <strong>{currentUser.name}</strong> before making a decision on their registration.</p>
          <Form.Group className="mb-3">
            <Form.Label>Information Required</Form.Label>
            <Form.Control 
              as="textarea" 
              rows={3} 
              value={moreInfoMessage}
              onChange={(e) => setMoreInfoMessage(e.target.value)}
              placeholder="Please specify what additional information is needed"
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMoreInfoModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="warning" 
            onClick={handleMoreInfoConfirm}
            disabled={!moreInfoMessage.trim()}
          >
            Request Information
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminLayout>
  );
};

export default UserManagement; 