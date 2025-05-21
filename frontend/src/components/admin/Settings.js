import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Alert, Spinner, InputGroup } from 'react-bootstrap';
import AdminLayout from './AdminLayout';
import { useSettings } from '../../context/SettingsContext';
import { FaClock, FaMoneyBillWave, FaStore, FaWrench } from 'react-icons/fa';

const Settings = () => {
  const { settings: appSettings, updateSettings, loading: settingsLoading } = useSettings();
  const [settings, setSettings] = useState({
    siteName: 'DeepFeed',
    contactEmail: 'admin@deepfeed.com',
    supportPhone: '+1 (555) 123-4567',
    deliveryFee: '4.99',
    minOrderAmount: '10.00',
    maintenanceMode: false,
    ratingTimeWindow: '24',
    refundTimeWindow: '60'
  });
  
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Load settings from context when available
  useEffect(() => {
    if (appSettings) {
      setSettings(appSettings);
    }
  }, [appSettings]);
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Update settings in context (which would save to backend in a real app)
    const success = await updateSettings(settings);
    
    setSaving(false);
    if (success) {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
      }, 3000);
    }
  };

  return (
    <AdminLayout title="System Settings">
      {saved && (
        <Alert variant="success" onClose={() => setSaved(false)} dismissible>
          Settings saved successfully!
        </Alert>
      )}
      
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaStore className="me-2" />
          <h5 className="mb-0">Business Information</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Contact Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="contactEmail"
                    value={settings.contactEmail}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Support Phone</Form.Label>
                  <Form.Control
                    type="text"
                    name="supportPhone"
                    value={settings.supportPhone}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaMoneyBillWave className="me-2" />
          <h5 className="mb-0">Order & Pricing Settings</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Order Amount ($)</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      step="0.01"
                      name="minOrderAmount"
                      value={settings.minOrderAmount}
                      onChange={handleInputChange}
                    />
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Customers cannot check out if their order is below this amount.
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Default Delivery Fee ($)</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      step="0.01"
                      name="deliveryFee"
                      value={settings.deliveryFee}
                      onChange={handleInputChange}
                    />
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Standard delivery fee applied to all orders.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaClock className="me-2" />
          <h5 className="mb-0">Time Settings</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Refund Time Window</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="number"
                      name="refundTimeWindow"
                      value={settings.refundTimeWindow}
                      onChange={handleInputChange}
                    />
                    <InputGroup.Text>min</InputGroup.Text>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Time window when customers can request refunds after ordering
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Rating Time Window</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="number"
                      name="ratingTimeWindow"
                      value={settings.ratingTimeWindow}
                      onChange={handleInputChange}
                    />
                    <InputGroup.Text>hours</InputGroup.Text>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Time window after delivery when customers can leave ratings
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaWrench className="me-2" />
          <h5 className="mb-0">System Controls</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="maintenance-mode"
                    label="Maintenance Mode"
                    name="maintenanceMode"
                    checked={settings.maintenanceMode}
                    onChange={handleInputChange}
                  />
                  <Form.Text className="text-muted">
                    When enabled, the site will show a maintenance message to all users except admins.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
      
      <div className="d-flex justify-content-end">
        <Button variant="secondary" className="me-2" disabled={saving}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={saving}>
          {saving ? (
            <>
              <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
              <span className="ms-2">Saving...</span>
            </>
          ) : 'Save Settings'}
        </Button>
      </div>
    </AdminLayout>
  );
};

export default Settings; 