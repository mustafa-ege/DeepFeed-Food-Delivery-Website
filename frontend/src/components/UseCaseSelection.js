import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../styles/UseCaseSelection.css';

const UseCaseSelection = () => {
  const navigate = useNavigate();

  const useCases = [
    {
      id: 1,
      title: 'UC-DF-01',
      name: 'Courier Dashboard',
      description: 'Allows couriers to manage their availability and handle orders.',
      status: 'Implemented',
      path: '/courier-dashboard'
    },
    {
      id: 2,
      title: 'UC-DF-02',
      name: 'Order Placement',
      description: 'Allows customers to browse menus, select items, and place orders.',
      status: 'Not Implemented',
      path: '/order-placement'
    },
    {
      id: 3,
      title: 'UC-DF-04',
      name: 'Manage Menu',
      description: 'Allows restaurant owners to add, update, or remove items from the menu.',
      status: 'Implemented',
      path: '/menu-management'
    }
  ];

  return (
      <Container className="mt-4">
        <h2 className="mb-4">DeepFeed Use Cases</h2>
        <p className="mb-4">Please select a use case to test:</p>

        <Row xs={1} md={3} className="g-4">
          {useCases.map(useCase => (
              <Col key={useCase.id}>
                <Card className={`use-case-card ${useCase.status === 'Implemented' ? 'implemented' : 'not-implemented'}`}>
                  <Card.Body>
                    <Card.Title>{useCase.title}</Card.Title>
                    <Card.Subtitle className="mb-2">{useCase.name}</Card.Subtitle>
                    <Card.Text>{useCase.description}</Card.Text>
                    <div className="status-badge mb-3">
                      {useCase.status}
                    </div>
                    <Button
                        variant={useCase.status === 'Implemented' ? 'primary' : 'secondary'}
                        disabled={useCase.status !== 'Implemented'}
                        onClick={() => navigate(useCase.path)}
                        className="w-100"
                    >
                      Test Use Case
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
          ))}
        </Row>

        <div className="info-box mt-5">
          <h5>UC-DF-01: Courier Dashboard</h5>
          <p><strong>Description:</strong> Allows couriers to manage their availability status, accept orders that are ready for pickup, and update the status of orders they are delivering.</p>
          <p><strong>Priority:</strong> High</p>
          <p><strong>Frequency:</strong> Daily</p>
        </div>
      </Container>
  );
};

export default UseCaseSelection;