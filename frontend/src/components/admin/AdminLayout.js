import React, { useState } from 'react';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaUsers, 
  FaMotorcycle, 
  FaPercentage, 
  FaChartBar, 
  FaBars, 
  FaTimes,
  FaUtensils,
  FaClipboardList,
  FaCog
} from 'react-icons/fa';
import '../../styles/admin-layout.css';

const AdminLayout = ({ children, title }) => {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const adminMenuItems = [
    { 
      path: '/admin-dashboard',
      name: 'Dashboard',
      icon: <FaChartBar />
    },
    { 
      path: '/admin/user-management',
      name: 'User Management',
      icon: <FaUsers />
    },
    { 
      path: '/admin/courier-management',
      name: 'Courier Management',
      icon: <FaMotorcycle />
    },
    { 
      path: '/admin/discount-management',
      name: 'Discount Management',
      icon: <FaPercentage />
    },
    { 
      path: '/admin/settings',
      name: 'System Configurations',
      icon: <FaCog />
    }
  ];

  return (
    <div className={`admin-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h3 className="admin-brand">DeepFeed</h3>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {sidebarCollapsed ? <FaBars /> : <FaTimes />}
          </button>
        </div>
        <div className="admin-sidebar-content">
          <Nav className="flex-column">
            {adminMenuItems.map((item) => (
              <Nav.Link
                as={Link}
                to={item.path}
                key={item.path}
                className={location.pathname === item.path ? 'active' : ''}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-text">{item.name}</span>
              </Nav.Link>
            ))}
          </Nav>
        </div>
      </div>

      {/* Main content */}
      <div className="admin-content">
        <div className="admin-header">
          <h1 className="admin-page-title">{title}</h1>
        </div>
        <div className="admin-main">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout; 