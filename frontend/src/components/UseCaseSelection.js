import React from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../styles/UseCaseSelection.css';

const UseCaseSelection = () => {
  const navigate = useNavigate();
  const [selectedUseCase, setSelectedUseCase] = React.useState(null); // ✅ FIXED

  const useCases = [
    {
      id: 1,
      title: 'UC-DF-05',
      name: 'Manage Coırier Availability',
      description: 'Allows couriers to manage their availability.',
      status: 'Implemented',
      path: '/courier-dashboard'
    },
    {
      id: 2,
      title: 'UC-DF-19',
      name: 'Order Food Manage Cart',
      description: 'Allows customers to browse menus, select items, and place orders.',
      detailedDescription: 'Allows customers to browse restaurant menus, add items to cart, customize their orders, and place them for delivery or pickup.',
      priority: 'High',
      frequency: 'Daily',
      status: 'Implemented',
      path: '/restaurant-selection'
    },
    {
      id: 3,
      title: 'UC-DF-04',
      name: 'Manage Menu',
      description: 'Allows restaurant owners to add, update, or remove items from the menu.',
      detailedDescription: 'Allows restaurant owners to add, update, or remove items from the menu, including details such as name, description, price, and dietary information.',
      priority: 'High',
      frequency: 'Weekly',
      status: 'Implemented',
      path: '/menu-management'
    },
    {
      id: 4,
      title: 'UC-DF-06',
      name: 'Manage Orders',
      description: 'Allows restaurant managers to review orders and update their status.',
      detailedDescription: 'Restaurant managers can review incoming orders, accept or reject them, and update order status as it progresses through preparation and delivery.',
      priority: 'High',
      frequency: 'Multiple times a day',
      status: 'Implemented',
      path: '/order-management'
    }
  ];

  const handleCardClick = (useCaseId) => {
    setSelectedUseCase(useCaseId);
  };

  const selectedUseCaseData = useCases.find(uc => uc.id === selectedUseCase);

  return (
      <div className="use-case-container">
        <h2 className="mb-4">DeepFeed Use Cases</h2>
        <p className="mb-4">Please select a use case to test:</p>

        <Row xs={1} md={3} className="g-4">
          {useCases.map(useCase => (
              <Col key={useCase.id}>
                <Card
                    className={`use-case-card ${useCase.status === 'Implemented' ? 'implemented' : 'not-implemented'} ${selectedUseCase === useCase.id ? 'selected' : ''}`}
                    onClick={() => handleCardClick(useCase.id)}
                >
                  <Card.Body>
                    <div className="use-case-content">
                      <div className="use-case-header">
                        <Card.Title>{useCase.title}</Card.Title>
                        <Card.Subtitle className="mb-2">{useCase.name}</Card.Subtitle>
                      </div>
                      <Card.Text>{useCase.description}</Card.Text>
                    </div>
                    <div className="status-badge mb-3">
                      {useCase.status}
                    </div>
                    <Button
                        variant={useCase.status === 'Implemented' ? 'primary' : 'secondary'}
                        disabled={useCase.status !== 'Implemented'}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(useCase.path);
                        }}
                        className="w-100"
                    >
                      Test Use Case
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
          ))}
        </Row>

        {selectedUseCaseData && (
            <div className="info-box mt-5">
              <h5>{selectedUseCaseData.title}: {selectedUseCaseData.name}</h5>
              <p><strong>Description:</strong> {selectedUseCaseData.detailedDescription}</p>
              <p><strong>Priority:</strong> {selectedUseCaseData.priority}</p>
              <p><strong>Frequency:</strong> {selectedUseCaseData.frequency}</p>

              {selectedUseCaseData.id === 2 && (
                  <ul>
                    <li>Browse menu items by categories</li>
                    <li>Add items to cart with quantity control</li>
                    <li>View and modify cart contents</li>
                    <li>Complete checkout process</li>
                    <li>View order status and history</li>
                  </ul>
              )}
              
              {selectedUseCaseData.id === 4 && (
                  <ul>
                    <li>View all orders for owned restaurants</li>
                    <li>Filter orders by status</li>
                    <li>Accept or reject new orders</li>
                    <li>Update order status as it progresses</li>
                    <li>Provide reason for order rejection</li>
                  </ul>
              )}
            </div>
        )}
      </div>
  );
};

export default UseCaseSelection;
