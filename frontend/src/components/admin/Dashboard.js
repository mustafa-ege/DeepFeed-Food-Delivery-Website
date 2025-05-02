import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaUsers, 
  FaMotorcycle, 
  FaUtensils, 
  FaShoppingBag, 
  FaClipboardList,
  FaChartLine,
  FaPercentage,
  FaExclamationTriangle
} from 'react-icons/fa';
import AdminLayout from './AdminLayout';
import adminService from '../../services/adminService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    usersByRole: {},
    restaurants: 0,
    orders: 0,
    activeOrders: 0,
    couriers: 0,
    activeCouriers: 0,
    revenue: {
      daily: 0,
      weekly: 0,
      monthly: 0
    },
    popularRestaurants: [],
    ordersByStatus: {},
    discounts: 0,
    activeDiscounts: 0,
    recentOrders: [],
    systemAlerts: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        // Use the adminService instead of direct axios call
        const data = await adminService.getDashboardStats();
        setStats({ ...data, loading: false });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        
        // Show error state instead of providing hardcoded fallback data
        setStats({
          loading: false,
          error: `Failed to connect to the API: ${error.message}. Please check your connection and try again.`
        });
      }
    };

    fetchDashboardStats();
  }, []);

  // Format the order status for display
  const formatOrderStatus = (status) => {
    switch(status) {
      case 'PENDING':
        return <span className="badge bg-warning text-dark">Pending</span>;
      case 'PREPARING':
        return <span className="badge bg-info">Preparing</span>;
      case 'IN_TRANSIT':
        return <span className="badge bg-primary">In Transit</span>;
      case 'DELIVERED':
        return <span className="badge bg-success">Delivered</span>;
      default:
        return <span className="badge bg-secondary">{status}</span>;
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <AdminLayout title="Admin Dashboard">
      {stats.loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : stats.error ? (
        <div className="alert alert-warning">
          <h5>API Connection Issue</h5>
          <p>{stats.error}</p>
          <p>The dashboard is showing placeholder data. Please ensure the backend API is running and accessible.</p>
        </div>
      ) : (
        <>
          {/* Stats Overview */}
          <Row className="gy-4 mb-4">
            <Col lg={3} sm={6}>
              <div className="admin-dashboard-card">
                <div className="admin-card-icon">
                  <FaUsers />
                </div>
                <div className="admin-card-title">Total Users</div>
                <div className="admin-card-value">{stats.users}</div>
                <Link to="/admin/user-management" className="btn btn-sm btn-outline-primary mt-3">
                  Manage Users
                </Link>
              </div>
            </Col>
            <Col lg={3} sm={6}>
              <div className="admin-dashboard-card">
                <div className="admin-card-icon">
                  <FaUtensils />
                </div>
                <div className="admin-card-title">Restaurants</div>
                <div className="admin-card-value">{stats.restaurants}</div>
                {stats.popularRestaurants && stats.popularRestaurants.length > 0 && (
                  <div className="small text-muted mt-2">
                    <strong>{stats.popularRestaurants[0]?.name}</strong> is most popular
                  </div>
                )}
              </div>
            </Col>
            <Col lg={3} sm={6}>
              <div className="admin-dashboard-card">
                <div className="admin-card-icon">
                  <FaClipboardList />
                </div>
                <div className="admin-card-title">Orders</div>
                <div className="admin-card-value">
                  {stats.orders}
                  <small className="ms-2 text-success">({stats.activeOrders} active)</small>
                </div>
                <div className="small text-muted mt-2">
                  {stats.ordersByStatus?.PENDING || 0} pending, {stats.ordersByStatus?.IN_TRANSIT || 0} in transit
                </div>
              </div>
            </Col>
            <Col lg={3} sm={6}>
              <div className="admin-dashboard-card">
                <div className="admin-card-icon">
                  <FaMotorcycle />
                </div>
                <div className="admin-card-title">Couriers</div>
                <div className="admin-card-value">
                  {stats.couriers}
                  <small className="ms-2 text-success">({stats.activeCouriers} active)</small>
                </div>
                <Link to="/admin/courier-management" className="btn btn-sm btn-outline-primary mt-3">
                  Manage Couriers
                </Link>
              </div>
            </Col>
          </Row>

          {/* Revenue Overview */}
          <Row className="gy-4 mb-4">
            <Col lg={4} sm={4}>
              <div className="admin-dashboard-card">
                <div className="admin-card-title">Daily Gross Order Revenue</div>
                <div className="admin-card-value text-success">
                  ${stats.revenue?.daily.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </div>
              </div>
            </Col>
            <Col lg={4} sm={4}>
              <div className="admin-dashboard-card">
                <div className="admin-card-title">Weekly Gross Order Revenue</div>
                <div className="admin-card-value text-success">
                  ${stats.revenue?.weekly.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </div>
              </div>
            </Col>
            <Col lg={4} sm={4}>
              <div className="admin-dashboard-card">
                <div className="admin-card-title">Monthly Gross Order Revenue</div>
                <div className="admin-card-value text-success">
                  ${stats.revenue?.monthly.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </div>
              </div>
            </Col>
          </Row>

          {/* System Alerts */}
          {stats.systemAlerts && stats.systemAlerts.length > 0 && (
            <div className="mb-4">
              <h4 className="mb-3">System Alerts</h4>
              {stats.systemAlerts.map(alert => (
                <div key={alert.id} className={`alert alert-${alert.type}`}>
                  <div className="d-flex align-items-center">
                    <FaExclamationTriangle className="me-2" />
                    <div>
                      <div className="fw-bold">{alert.message}</div>
                      <small>{formatDate(alert.date)}</small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Row className="mb-4">
            {/* Recent Orders */}
            <Col lg={8}>
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Recent Orders</h5>
                  <Button variant="outline-primary" size="sm">
                    View All Orders
                  </Button>
                </Card.Header>
                <Card.Body className="p-0">
                  {stats.recentOrders && stats.recentOrders.length > 0 ? (
                    <div className="table-responsive">
                      <Table hover className="mb-0">
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Restaurant</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentOrders.map(order => (
                            <tr key={order.id}>
                              <td>#{order.id}</td>
                              <td>{order.customer}</td>
                              <td>{order.restaurant}</td>
                              <td>${order.total.toFixed(2)}</td>
                              <td>{formatOrderStatus(order.status)}</td>
                              <td>{formatDate(order.date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted">
                      No recent orders to display
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* User Distribution */}
            <Col lg={4}>
              <Card className="h-100">
                <Card.Header>
                  <h5 className="mb-0">User Distribution</h5>
                </Card.Header>
                <Card.Body>
                  {Object.entries(stats.usersByRole).length > 0 ? (
                    Object.entries(stats.usersByRole).map(([role, count]) => (
                      <div key={role} className="d-flex justify-content-between align-items-center mb-3">
                        <div>{role.charAt(0) + role.slice(1).toLowerCase().replace('_', ' ')}</div>
                        <div className="progress" style={{ height: '10px', width: '60%' }}>
                          <div 
                            className={`progress-bar ${role === 'CUSTOMER' ? 'bg-success' : 
                                              role === 'RESTAURANT_OWNER' ? 'bg-info' : 
                                              role === 'COURIER' ? 'bg-warning' : 'bg-danger'}`} 
                            role="progressbar" 
                            style={{ width: `${stats.users > 0 ? (count / stats.users) * 100 : 0}%` }}
                            aria-valuenow={stats.users > 0 ? (count / stats.users) * 100 : 0}
                            aria-valuemin="0" 
                            aria-valuemax="100"
                          ></div>
                        </div>
                        <div className="fw-bold">{count}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-muted">
                      No user data available
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Popular Restaurants */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Popular Restaurants</h5>
                </Card.Header>
                <Card.Body>
                  {stats.popularRestaurants && stats.popularRestaurants.length > 0 ? (
                    <div className="table-responsive">
                      <Table hover striped>
                        <thead>
                          <tr>
                            <th>Restaurant</th>
                            <th>Total Orders</th>
                            <th>Rating</th>
                            <th>Performance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.popularRestaurants.map((restaurant, index) => (
                            <tr key={index}>
                              <td><strong>{restaurant.name}</strong></td>
                              <td>{restaurant.orders}</td>
                              <td>
                                <div className="text-warning">
                                  {restaurant.rating} ★
                                </div>
                              </td>
                              <td>
                                <div className="progress" style={{ height: '8px' }}>
                                  <div
                                    className="progress-bar bg-success"
                                    style={{ width: `${(restaurant.orders / (stats.popularRestaurants[0]?.orders || 1)) * 100}%` }}
                                  ></div>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted">
                      No restaurant data available
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Quick Links */}
          <Row className="mb-4">
            <Col>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Quick Actions</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to="/admin/user-management" className="btn btn-outline-primary">
                      <FaUsers className="me-2" /> Add New User
                    </Link>
                    <Link to="/admin/courier-management" className="btn btn-outline-primary">
                      <FaMotorcycle className="me-2" /> Add New Courier
                    </Link>
                    <Link to="/admin/discount-management" className="btn btn-outline-primary">
                      <FaPercentage className="me-2" /> Create Discount
                    </Link>
                    <Link to="/admin/settings" className="btn btn-outline-primary">
                      <FaChartLine className="me-2" /> System Settings
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </AdminLayout>
  );
};

export default Dashboard; 