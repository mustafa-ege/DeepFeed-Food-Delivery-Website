# DeepFeed Restaurant and Menu API

This document provides information about the available API endpoints and sample request bodies for testing with Postman.

## Restaurant Endpoints

### Create a new restaurant
**POST** `http://localhost:8080/api/restaurants`

**Request Body:**
```json
{
  "name": "Delicious Restaurant",
  "address": "123 Main Street, City",
  "contactInfo": "contact@restaurant.com",
  "description": "A fantastic dining experience",
  "addressId": 1,
  "phoneNumber": "555-123-4567",
  "cuisineType": "Italian",
  "deliveryRange": 10,
  "businessHours": "Mon-Fri 9AM-9PM, Sat-Sun 10AM-10PM",
  "status": "OPEN",
  "userId": 1
}
```

### Get all restaurants
**GET** `http://localhost:8080/api/restaurants`

### Get restaurant by ID
**GET** `http://localhost:8080/api/restaurants/{id}`

### Update a restaurant
**PUT** `http://localhost:8080/api/restaurants/{id}`

**Request Body:**
```json
{
  "name": "Updated Restaurant Name",
  "address": "456 New Address, City",
  "contactInfo": "new-contact@restaurant.com",
  "description": "Updated restaurant description",
  "addressId": 1,
  "phoneNumber": "555-987-6543",
  "cuisineType": "Mexican",
  "deliveryRange": 15,
  "businessHours": "Mon-Sun 8AM-10PM",
  "status": "OPEN",
  "userId": 1
}
```

### Delete a restaurant
**DELETE** `http://localhost:8080/api/restaurants/{id}`

### Add a default restaurant (for testing)
**POST** `http://localhost:8080/api/restaurants/default`

## Menu Item Endpoints

### Get all menu items
**GET** `http://localhost:8080/api/menu-items`

### Get menu item by ID
**GET** `http://localhost:8080/api/menu-items/{id}`

### Get menu items for a restaurant
**GET** `http://localhost:8080/api/menu-items/restaurant/{restaurantId}`

## Restaurant Menu Item Endpoints

### Add a new menu item to a restaurant
**POST** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items`

**Request Body:**
```json
{
  "name": "Margherita Pizza",
  "description": "Classic pizza with tomato sauce, mozzarella, and basil",
  "price": 12.99,
  "calories": 850,
  "allergens": "Gluten, Dairy",
  "category": "Pizza",
  "isAvailable": true,
  "imageUrl": "https://example.com/images/pizza.jpg",
  "userId": 1
}
```

### Get all menu items for a restaurant
**GET** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items`

### Get available menu items for a restaurant
**GET** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items/available`

### Get a specific menu item from a restaurant
**GET** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items/{itemId}`

### Update a menu item for a restaurant
**PUT** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items/{itemId}`

**Request Body:**
```json
{
  "name": "Updated Pizza Name",
  "description": "New description for this delicious pizza",
  "price": 14.99,
  "calories": 900,
  "allergens": "Gluten, Dairy, Eggs",
  "category": "Specialty Pizza",
  "isAvailable": true,
  "imageUrl": "https://example.com/images/updated-pizza.jpg",
  "userId": 1
}
```

### Delete a menu item from a restaurant
**DELETE** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items/{itemId}`

### Add a default menu item for testing
**POST** `http://localhost:8080/api/restaurants/{restaurantId}/menu-items/default`

## Notes for Testing

1. Replace `{id}`, `{restaurantId}`, and `{itemId}` with actual numeric values
2. For POST and PUT requests, set the Content-Type header to "application/json"
3. Make sure your Spring Boot application is running on port 8080
