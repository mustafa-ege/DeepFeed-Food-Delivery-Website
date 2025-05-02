package com.deepfeed.backend.config;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.*;
import com.deepfeed.backend.repository.*;
import com.deepfeed.backend.service.CourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.sql.Timestamp;
import java.util.List;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Configuration
public class DataInitializer {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantOwnerRepository restaurantOwnerRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private CourierRepository courierRepository;
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CourierService courierService;

    // Define a constant for the placeholder image
    private static final String PLACEHOLDER_IMAGE_URL = "uploads/cc83fdd3-2597-44d8-98ca-d2b62a5fa16c.jpg";

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            // Check if the database has required initial data
            // We'll check both users and categories to determine if initialization is needed
            boolean hasCategories = categoryRepository.count() > 0;
            boolean hasUsers = userRepository.count() > 0;
            boolean hasMenuItems = menuItemRepository.count() > 0;
            boolean hasOrders = orderRepository.count() > 0;

            // Only skip initialization if we have all the necessary data
            if (hasCategories && hasUsers && hasMenuItems && hasOrders) {
                System.out.println("Database already contains complete data, skipping initialization");
                return;
            }

            // If we're missing any data, perform a clean initialization
            if (!hasCategories || !hasUsers || !hasMenuItems || !hasOrders) {
                System.out.println("Database is missing some required data, performing initialization");

                // Clear existing data for a clean initialization
                menuItemRepository.deleteAll();
                categoryRepository.deleteAll();
                restaurantRepository.deleteAll();
                restaurantOwnerRepository.deleteAll();
                customerRepository.deleteAll();
                courierRepository.deleteAll();
                userRepository.deleteAll();
            }

            System.out.println("Initializing database with sample data...");

            // Create default users
            User adminUser = createUser("Default Admin", "admin", "admin@deepfeed.com", "admin123", UserRole.ADMIN);
            User ownerUser = createUser("Default Restaurant Owner", "owner", "owner@deepfeed.com", "owner123", UserRole.RESTAURANT_OWNER);
            User ownerUser2 = createUser("Second Restaurant Owner", "owner2", "owner2@deepfeed.com", "123123", UserRole.RESTAURANT_OWNER);
            User ownerUser3 = createUser("Third Restaurant Owner", "owner3", "owner3@deepfeed.com", "123123", UserRole.RESTAURANT_OWNER);
            User customerUser = createUser("Default Customer", "customer", "customer@deepfeed.com", "customer123", UserRole.CUSTOMER);
//            User courierUser = createUser("Default Courier", "courier", "courier@deepfeed.com", "courier123", UserRole.COURIER);

            if (adminUser == null || ownerUser == null || ownerUser2 == null || ownerUser3 == null || customerUser == null) {
                System.err.println("Failed to create default users");
                return;
            }

            // Create default customer
            Customer customer = new Customer();
            customer.setUser(customerUser);
            customer.setPhoneNumber("555-123-4567");
            customer.setAddress("123 Customer St, Customertown");
            customerRepository.save(customer);




            // Create a RestaurantOwner linked to the User
            RestaurantOwner owner = createRestaurantOwner(ownerUser, "555-123-4567", "123 Restaurant St, Foodville");
            if (owner == null) return;

            // Create second restaurant owner
            RestaurantOwner owner2 = createRestaurantOwner(ownerUser2, "555-789-1234", "456 Restaurant St, Foodville");
            if (owner2 == null) return;

            // Create third restaurant owner (without any restaurants)
            RestaurantOwner owner3 = createRestaurantOwner(ownerUser3, "555-246-8135", "789 Restaurant St, Foodville");
            if (owner3 == null) return;

            // Create restaurants for the first owner
            Restaurant restaurant = createRestaurant(ownerUser.getId(), "DeepFeed Demo Restaurant", "123 Restaurant St, Foodville");
            if (restaurant == null) return;

            Restaurant restaurant3 = createRestaurant(ownerUser.getId(), "Hacettepe University Cafeteria", "Hacettepe University Campus, Ankara");
            if (restaurant3 == null) return;

            // Create a second restaurant for owner2
            Restaurant restaurant2 = createRestaurant(ownerUser2.getId(), "Second Owner's Restaurant", "456 Restaurant St, Foodville");
            if (restaurant2 == null) return;

            // Add the restaurants to the first owner's list
            addRestaurantToOwner(owner, restaurant.getId());
            addRestaurantToOwner(owner, restaurant3.getId());

            // Add the second restaurant to owner2's list
            addRestaurantToOwner(owner2, restaurant2.getId());

            // Create Categories for the first restaurant
            System.out.println("Creating categories for first restaurant...");
            Category burgers = createCategory("Burgers", "Delicious burger options", 1, restaurant.getId());
            Category sides = createCategory("Sides", "Perfect companions to your meal", 2, restaurant.getId());
            Category drinks = createCategory("Drinks", "Refreshing beverages", 3, restaurant.getId());
            Category desserts = createCategory("Desserts", "Sweet treats to finish your meal", 4, restaurant.getId());

            // Create Categories for the second restaurant
            System.out.println("Creating categories for second restaurant...");
            Category appetizers = createCategory("Appetizers", "Start your meal right", 1, restaurant2.getId());
            Category mains = createCategory("Main Courses", "Hearty entrees", 2, restaurant2.getId());
            Category beverages = createCategory("Beverages", "Drinks and refreshments", 3, restaurant2.getId());
            Category sweets = createCategory("Desserts", "Sweet endings", 4, restaurant2.getId());

            // Create some menu items for each category in the first restaurant
            if (burgers != null) {
                System.out.println("Adding burger menu items to first restaurant...");
                createMenuItem("Classic Burger", "Beef patty with lettuce, tomato, and special sauce", 9.99f, 650,
                        PLACEHOLDER_IMAGE_URL, true, true, burgers.getId(), restaurant.getId());
                createMenuItem("Cheeseburger", "Classic burger with American cheese", 10.99f, 750,
                        PLACEHOLDER_IMAGE_URL, true, false, burgers.getId(), restaurant.getId());
                createMenuItem("Deluxe Burger", "Premium beef with bacon, cheese, and avocado", 14.99f, 950,
                        PLACEHOLDER_IMAGE_URL, true, true, burgers.getId(), restaurant.getId());
            }

            if (sides != null) {
                System.out.println("Adding sides menu items to first restaurant...");
                createMenuItem("French Fries", "Crispy golden fries", 3.99f, 400,
                        PLACEHOLDER_IMAGE_URL, true, false, sides.getId(), restaurant.getId());
                createMenuItem("Onion Rings", "Battered and fried onion rings", 4.99f, 450,
                        PLACEHOLDER_IMAGE_URL, true, false, sides.getId(), restaurant.getId());
            }

            if (drinks != null) {
                System.out.println("Adding drinks menu items to first restaurant...");
                createMenuItem("Soda", "Cola, Lemon-lime, or Root Beer", 2.49f, 200,
                        PLACEHOLDER_IMAGE_URL, true, false, drinks.getId(), restaurant.getId());
                createMenuItem("Milkshake", "Vanilla, Chocolate, or Strawberry", 5.99f, 650,
                        PLACEHOLDER_IMAGE_URL, true, true, drinks.getId(), restaurant.getId());
            }

            if (desserts != null) {
                System.out.println("Adding dessert menu items to first restaurant...");
                createMenuItem("Ice Cream", "Two scoops of vanilla ice cream", 3.99f, 350,
                        PLACEHOLDER_IMAGE_URL, true, false, desserts.getId(), restaurant.getId());
                createMenuItem("Chocolate Cake", "Rich chocolate cake with frosting", 6.99f, 550,
                        PLACEHOLDER_IMAGE_URL, true, false, desserts.getId(), restaurant.getId());
            }

            // Create menu items for second restaurant
            if (appetizers != null) {
                System.out.println("Adding appetizer menu items to second restaurant...");
                createMenuItem("Bruschetta", "Toasted bread with tomatoes and herbs", 7.99f, 320,
                        PLACEHOLDER_IMAGE_URL, true, true, appetizers.getId(), restaurant2.getId());
                createMenuItem("Mozzarella Sticks", "Breaded and fried cheese sticks", 6.99f, 450,
                        PLACEHOLDER_IMAGE_URL, true, false, appetizers.getId(), restaurant2.getId());
            }

            if (mains != null) {
                System.out.println("Adding main course menu items to second restaurant...");
                createMenuItem("Grilled Salmon", "Fresh salmon with lemon and herbs", 18.99f, 550,
                        PLACEHOLDER_IMAGE_URL, true, true, mains.getId(), restaurant2.getId());
                createMenuItem("Pasta Primavera", "Pasta with seasonal vegetables", 14.99f, 680,
                        PLACEHOLDER_IMAGE_URL, true, false, mains.getId(), restaurant2.getId());
            }

            if (beverages != null) {
                System.out.println("Adding beverage menu items to second restaurant...");
                createMenuItem("House Wine", "Red or white wine by the glass", 8.99f, 150,
                        PLACEHOLDER_IMAGE_URL, true, false, beverages.getId(), restaurant2.getId());
                createMenuItem("Craft Beer", "Local brewery selection", 6.99f, 200,
                        PLACEHOLDER_IMAGE_URL, true, true, beverages.getId(), restaurant2.getId());
            }

            if (sweets != null) {
                System.out.println("Adding dessert menu items to second restaurant...");
                createMenuItem("Tiramisu", "Classic Italian dessert", 8.99f, 420,
                        PLACEHOLDER_IMAGE_URL, true, true, sweets.getId(), restaurant2.getId());
                createMenuItem("Cheesecake", "New York style cheesecake", 7.99f, 480,
                        PLACEHOLDER_IMAGE_URL, true, false, sweets.getId(), restaurant2.getId());
            }

            // Create some uncategorized items for first restaurant
            System.out.println("Adding uncategorized menu items to first restaurant...");
            createMenuItem("Daily Special", "Ask your server for today's special", 12.99f, null,
                    PLACEHOLDER_IMAGE_URL, true, false, null, restaurant.getId());
            createMenuItem("Seasonal Item", "Limited time offering", 8.99f, 400,
                    PLACEHOLDER_IMAGE_URL, true, true, null, restaurant.getId());

            // Create some uncategorized items for second restaurant
            System.out.println("Adding uncategorized menu items to second restaurant...");
            createMenuItem("Chef's Special", "Special creation by our chef", 22.99f, null,
                    PLACEHOLDER_IMAGE_URL, true, true, null, restaurant2.getId());
            createMenuItem("Seasonal Salad", "Fresh local ingredients", 9.99f, 280,
                    PLACEHOLDER_IMAGE_URL, true, false, null, restaurant2.getId());

            // Create Categories for the third restaurant (Cafeteria)
            System.out.println("Creating categories for cafeteria restaurant...");
            Category dailyMenu = createCategory("Daily Menu", "Today's specials", 1, restaurant3.getId());
            Category snacks = createCategory("Snacks", "Quick bites", 2, restaurant3.getId());
            Category hotDrinks = createCategory("Hot Drinks", "Coffee and tea", 3, restaurant3.getId());
            Category coldDrinks = createCategory("Cold Drinks", "Refreshing beverages", 4, restaurant3.getId());

            // Create menu items for the cafeteria
            if (dailyMenu != null) {
                System.out.println("Adding daily menu items to cafeteria...");
                createMenuItem("Soup of the Day", "Freshly made soup", 3.50f, 180,
                        PLACEHOLDER_IMAGE_URL, true, false, dailyMenu.getId(), restaurant3.getId());
                createMenuItem("Lunch Plate", "Main dish with sides", 8.99f, 650,
                        PLACEHOLDER_IMAGE_URL, true, true, dailyMenu.getId(), restaurant3.getId());
                createMenuItem("Vegetarian Option", "Plant-based main dish", 7.99f, 450,
                        PLACEHOLDER_IMAGE_URL, true, false, dailyMenu.getId(), restaurant3.getId());
            }

            if (snacks != null) {
                System.out.println("Adding snack items to cafeteria...");
                createMenuItem("Sandwich", "Fresh bread with fillings", 5.50f, 350,
                        PLACEHOLDER_IMAGE_URL, true, false, snacks.getId(), restaurant3.getId());
                createMenuItem("Fruit Cup", "Assorted seasonal fruits", 3.99f, 120,
                        PLACEHOLDER_IMAGE_URL, true, true, snacks.getId(), restaurant3.getId());
                createMenuItem("Pastry", "Freshly baked goods", 2.50f, 280,
                        PLACEHOLDER_IMAGE_URL, true, false, snacks.getId(), restaurant3.getId());
            }

            if (hotDrinks != null) {
                System.out.println("Adding hot drink items to cafeteria...");
                createMenuItem("Coffee", "Freshly brewed coffee", 2.00f, 5,
                        PLACEHOLDER_IMAGE_URL, true, true, hotDrinks.getId(), restaurant3.getId());
                createMenuItem("Tea", "Variety of teas", 1.50f, 0,
                        PLACEHOLDER_IMAGE_URL, true, false, hotDrinks.getId(), restaurant3.getId());
                createMenuItem("Hot Chocolate", "Rich and creamy", 2.50f, 150,
                        PLACEHOLDER_IMAGE_URL, true, false, hotDrinks.getId(), restaurant3.getId());
            }

            if (coldDrinks != null) {
                System.out.println("Adding cold drink items to cafeteria...");
                createMenuItem("Iced Coffee", "Chilled coffee with ice", 3.00f, 80,
                        PLACEHOLDER_IMAGE_URL, true, false, coldDrinks.getId(), restaurant3.getId());
                createMenuItem("Lemonade", "Freshly squeezed lemonade", 2.50f, 120,
                        PLACEHOLDER_IMAGE_URL, true, true, coldDrinks.getId(), restaurant3.getId());
                createMenuItem("Water", "Bottled mineral water", 1.00f, 0,
                        PLACEHOLDER_IMAGE_URL, true, false, coldDrinks.getId(), restaurant3.getId());
            }

            // Create some uncategorized items for cafeteria
            System.out.println("Adding uncategorized menu items to cafeteria...");
            createMenuItem("Weekly Special", "Ask server for details", 9.99f, null,
                    PLACEHOLDER_IMAGE_URL, true, true, null, restaurant3.getId());
            createMenuItem("Student Meal Deal", "Budget-friendly combination", 6.99f, 750,
                    PLACEHOLDER_IMAGE_URL, true, false, null, restaurant3.getId());

            System.out.println("Sample data has been initialized!");

            // Create multiple orders for owner1 and owner2
            System.out.println("Creating sample orders for restaurant owners...");

            Courier defaultCourier = addDefaultCourier();
            // random couriers
            Courier courier0 = createCourier(
                    "Ali Courier", "courier0", "c0@deepfeed.com", "5551234567",
                    "Bicycle", 39.93, 32.85, 1L);
            Courier courier1 = createCourier(
                    "Veli Courier", "courier1", "c1@deepfeed.com", "5551234567",
                    "Bicycle", 39.93, 32.85, 2L);
            Courier courier2 = createCourier(
                    "Ayse Courier", "courier2", "c2@deepfeed.com", "5551234567",
                    "Bicycle", 39.93, 32.85, 3L);
            Courier courier3 = createCourier(
                    "Fatma Courier", "courier3", "c3@deepfeed.com", "5551234567",
                    "Bicycle", 39.93, 32.85, 2L);
            Courier courier4 = createCourier(
                    "Ahmet Courier", "courier4", "c4@deepfeed.com", "5551234567",
                    "Bicycle", 39.93, 32.85, 1L);



            // Create orders for owner1's first restaurant (restaurant 1)
            createMockOrder(customer, restaurant, "Bring extra sauce", OrderStatus.PENDING, null, null);

            Timestamp twoDaysAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(2));
            createMockOrder(customer, restaurant, "No onions please", OrderStatus.CONFIRMED, twoDaysAgo, null);

            Timestamp oneDayAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(1));
            createMockOrder(customer, restaurant, "Gluten-free if possible", OrderStatus.IN_PREPARATION, oneDayAgo, null);

            // Create orders for owner1's second restaurant (restaurant 3 - cafeteria)
            createMockOrder(customer, restaurant3, "Need utensils", OrderStatus.READY_FOR_PICKUP, null, null);

            // Create orders for owner2's restaurant (restaurant 2)
            createMockOrder(customer, restaurant2, "Extra spicy please", OrderStatus.PENDING, null, null);
            createMockOrder(customer, restaurant2, "Allergic to peanuts", OrderStatus.CONFIRMED, twoDaysAgo, null);
            createMockOrder(customer, restaurant2, "Delivery instructions: Ring bell twice", OrderStatus.REJECTED, oneDayAgo, null);
            createMockOrder(customer, restaurant2, "Special occasion - Birthday", OrderStatus.DELIVERED, new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(3)), null);

            // Create test orders for ETA testing
            createMockOrder(customer, restaurant, "ETA Test Order 1", OrderStatus.READY_FOR_PICKUP, null, null);
            createMockOrder(customer, restaurant, "ETA Test Order 2", OrderStatus.READY_FOR_PICKUP, null, null);
            createMockOrder(customer, restaurant, "ETA Test Order 3", OrderStatus.READY_FOR_PICKUP, null, null);

            createMockOrder(customer, restaurant2, "thx", OrderStatus.READY_FOR_PICKUP, null, defaultCourier);
            createMockOrder(customer, restaurant2, "thx", OrderStatus.READY_FOR_PICKUP, null, courier2);


        };
    }

    // Helper methods to handle null values and exceptions

    private User createUser(String name, String username, String email, String password, UserRole role) {
        try {
            User user = new User();
            user.setName(name);
            user.setUsername(username);
            user.setEmail(email);
            user.setPasswordHash(password);
            user.setRole(role);
            user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
            return userRepository.save(user);
        } catch (Exception e) {
            System.err.println("Error creating user: " + e.getMessage());
            return null;
        }
    }

    private RestaurantOwner createRestaurantOwner(User user, String phoneNumber, String address) {
        try {
            RestaurantOwner owner = new RestaurantOwner();
            owner.setUser(user);
            owner.setPhoneNumber(phoneNumber);
            owner.setAddress(address);
            owner.setOwnedRestaurantIds(new ArrayList<>());
            return restaurantOwnerRepository.save(owner);
        } catch (Exception e) {
            System.err.println("Error creating restaurant owner: " + e.getMessage());
            return null;
        }
    }

    private Restaurant createRestaurant(Long userId, String name, String address) {
        try {
            Restaurant restaurant = new Restaurant();
            restaurant.setName(name);
            restaurant.setAddress(address);
            restaurant.setContactInfo("555-123-4567");
            restaurant.setDescription("A demo restaurant for testing the DeepFeed application");
            restaurant.setUserId(userId);
            restaurant.setStatus("ACTIVE");
            restaurant.setCuisineType("American, Burgers");
            restaurant.setDeliveryRange(10);
            restaurant.setBusinessHours("Mon-Fri: 10AM-10PM, Sat-Sun: 11AM-11PM");
            restaurant.setLatitude(39.92077); // Sample location: Ankara
            restaurant.setLongitude(32.85411);
            return restaurantRepository.save(restaurant);
        } catch (Exception e) {
            System.err.println("Error creating restaurant: " + e.getMessage());
            return null;
        }
    }

    private void addRestaurantToOwner(RestaurantOwner owner, Long restaurantId) {
        try {
            owner.getOwnedRestaurantIds().add(restaurantId);
            restaurantOwnerRepository.save(owner);
        } catch (Exception e) {
            System.err.println("Error adding restaurant to owner: " + e.getMessage());
        }
    }

    private Category createCategory(String name, String description, int displayOrder, Long restaurantId) {
        try {
            Category category = new Category();
            category.setName(name);
            category.setDescription(description);
            category.setDisplayOrder(displayOrder);
            category.setRestaurantId(restaurantId);
            return categoryRepository.save(category);
        } catch (Exception e) {
            System.err.println("Error creating category: " + e.getMessage());
            return null;
        }
    }

    private MenuItem createMenuItem(String name, String description, Float price, Integer calories,
                                    String imageUrl, Boolean available, Boolean isPopular,
                                    Long categoryId, Long restaurantId) {
        try {
            MenuItem menuItem = new MenuItem();
            menuItem.setName(name);
            menuItem.setDescription(description);
            menuItem.setPrice(price);
            menuItem.setCalories(calories);
            menuItem.setImageUrl(imageUrl);
            menuItem.setIsAvailable(available);
            menuItem.setIsPopular(isPopular);
            menuItem.setCategoryId(categoryId);
            if (categoryId != null) {
                menuItem.setCategory(categoryRepository.findById(categoryId).map(Category::getName).orElse("Unknown"));
            } else {
                menuItem.setCategory(null); // Explicitly set null for uncategorized items
            }
            menuItem.setRestaurantId(restaurantId);
            menuItem.setUserId(1L);

            // Set timestamps
            Timestamp now = new Timestamp(System.currentTimeMillis());
            menuItem.setCreatedAt(now);
            menuItem.setUpdatedAt(now);

            return menuItemRepository.save(menuItem);
        } catch (Exception e) {
            System.err.println("Error creating menu item: " + e.getMessage());
            return null;
        }
    }
    // Creates a mock order with only essential fields populated.
    // The orderStatus is set as PENDING. Other statuses such as ACCEPTED, DELIVERED must be set by other parties!
    // estimatedDeliveryTime will be updated later by the assigned courier after pickup.

    private void createMockOrder(Customer customer, Restaurant restaurant, String specialInstructions, OrderStatus status,
                                 Timestamp placedAtOverride, Courier courier) {
        try {
            System.out.println("Creating mock order for customer: " + customer.getUser().getUsername() + " at restaurant: "
                    + restaurant.getName() + " with status: " + status);

            // Fetch menu items ONLY for this restaurant
            List<MenuItem> menuItems = menuItemRepository.findByRestaurantId(restaurant.getId());

            if (menuItems.isEmpty()) {
                System.err.println("No menu items found for restaurant: " + restaurant.getName());
                return;
            }

            // Limit to first 2 items to keep it simple
            List<MenuItem> selectedItems = menuItems.size() > 2 ? menuItems.subList(0, 2) : menuItems;

            // Create Order
            Order mockOrder = new Order();
            mockOrder.setCustomer(customer);
            mockOrder.setRestaurant(restaurant);
            mockOrder.setOrderStatus(status);
            mockOrder.setPaymentStatus(PaymentStatus.PAID);
            mockOrder.setDeliveryAddress("123 Mockingbird Lane");
            mockOrder.setDeliveryLatitude(39.92077); // Sample location: Ankara
            mockOrder.setDeliveryLongitude(32.85411);

            // Use provided timestamp or current time
            Timestamp orderTime = placedAtOverride != null ? placedAtOverride : new Timestamp(System.currentTimeMillis());
            mockOrder.setPlacedAt(orderTime);

            // Set status timestamps based on status
            if (status == OrderStatus.CONFIRMED || status == OrderStatus.IN_PREPARATION ||
                status == OrderStatus.READY_FOR_PICKUP || status == OrderStatus.DELIVERED) {
                mockOrder.setAcceptedAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(1)));
            }
            if (status == OrderStatus.DELIVERED) {
                mockOrder.setPickedUpAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(2)));
                mockOrder.setDeliveredAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(3)));
            }

            // Set status related data
            if (status == OrderStatus.REJECTED) {
                mockOrder.setRejectionReason("Item unavailable at this time");
            } else if (status == OrderStatus.CONFIRMED) {
                mockOrder.setStatusNotes("Order confirmed, preparing soon");
            } else if (status == OrderStatus.IN_PREPARATION) {
                mockOrder.setStatusNotes("Your order is being prepared");
            } else if (status == OrderStatus.READY_FOR_PICKUP) {
                mockOrder.setStatusNotes("Your order is ready for pickup/delivery");
            } else if (status == OrderStatus.DELIVERED) {
                mockOrder.setStatusNotes("Order successfully delivered");
            }

            mockOrder.setTotalAmount(BigDecimal.ZERO); // Will be updated
            mockOrder.setTotalCalories(0);
            mockOrder.setSpecialInstructions(specialInstructions);

            // Save order first to generate ID
            mockOrder = orderRepository.save(mockOrder);

            // Create OrderItems
            List<OrderItem> orderItems = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;
            int totalCalories = 0;

            for (MenuItem item : selectedItems) {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(mockOrder);
                orderItem.setMenuItem(item);
                orderItem.setQuantity(2); // 2 items each
                orderItem.setPriceAtOrder(BigDecimal.valueOf(item.getPrice()));
                orderItem.setSubtotal(BigDecimal.valueOf(item.getPrice() * 2));
                orderItem.setCalories(item.getCalories() != null ? item.getCalories() * 2 : 0);

                totalAmount = totalAmount.add(orderItem.getSubtotal());
                totalCalories += orderItem.getCalories();

                orderItems.add(orderItem);
            }

            mockOrder.setOrderItems(orderItems);
            mockOrder.setTotalAmount(totalAmount);
            mockOrder.setTotalCalories(totalCalories);

            if (courier != null)
                mockOrder.setCourier(courier);

            // Save order with items
            orderRepository.save(mockOrder);

            System.out.println("Mock order created successfully for customer: " + customer.getUser().getUsername() +
                " at restaurant: " + restaurant.getName() + " with status: " + status);
        } catch (Exception e) {
            System.err.println("Failed to create mock order: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private Order createMockOrderWithLocation(Customer customer, Restaurant restaurant, String specialInstructions, 
                                            OrderStatus status, Timestamp placedAtOverride, Courier courier,
                                            double deliveryLat, double deliveryLon) {
        try {
            System.out.println("Creating mock order with location for customer: " + customer.getUser().getUsername() + 
                             " at restaurant: " + restaurant.getName() + " with status: " + status);

            List<MenuItem> menuItems = menuItemRepository.findByRestaurantId(restaurant.getId());

            if (menuItems.isEmpty()) {
                System.err.println("No menu items found for restaurant: " + restaurant.getName());
                return null;
            }

            List<MenuItem> selectedItems = menuItems.size() > 2 ? menuItems.subList(0, 2) : menuItems;

            Order mockOrder = new Order();
            mockOrder.setCustomer(customer);
            mockOrder.setRestaurant(restaurant);
            mockOrder.setOrderStatus(status);
            mockOrder.setPaymentStatus(PaymentStatus.PAID);
            mockOrder.setDeliveryAddress("Test Location " + deliveryLat + ", " + deliveryLon);
            mockOrder.setDeliveryLatitude(deliveryLat);
            mockOrder.setDeliveryLongitude(deliveryLon);

            Timestamp orderTime = placedAtOverride != null ? placedAtOverride : new Timestamp(System.currentTimeMillis());
            mockOrder.setPlacedAt(orderTime);

            if (status == OrderStatus.CONFIRMED || status == OrderStatus.IN_PREPARATION ||
                status == OrderStatus.READY_FOR_PICKUP || status == OrderStatus.DELIVERED) {
                mockOrder.setAcceptedAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(1)));
            }
            if (status == OrderStatus.DELIVERED) {
                mockOrder.setPickedUpAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(2)));
                mockOrder.setDeliveredAt(new Timestamp(orderTime.getTime() + TimeUnit.HOURS.toMillis(3)));
            }

            mockOrder.setStatusNotes("Test order with specific delivery location");
            mockOrder.setTotalAmount(BigDecimal.ZERO);
            mockOrder.setTotalCalories(0);
            mockOrder.setSpecialInstructions(specialInstructions);

            mockOrder = orderRepository.save(mockOrder);

            List<OrderItem> orderItems = new ArrayList<>();
            BigDecimal totalAmount = BigDecimal.ZERO;
            int totalCalories = 0;

            for (MenuItem item : selectedItems) {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(mockOrder);
                orderItem.setMenuItem(item);
                orderItem.setQuantity(2);
                orderItem.setPriceAtOrder(BigDecimal.valueOf(item.getPrice()));
                orderItem.setSubtotal(BigDecimal.valueOf(item.getPrice() * 2));
                orderItem.setCalories(item.getCalories() != null ? item.getCalories() * 2 : 0);

                totalAmount = totalAmount.add(orderItem.getSubtotal());
                totalCalories += orderItem.getCalories();

                orderItems.add(orderItem);
            }

            mockOrder.setOrderItems(orderItems);
            mockOrder.setTotalAmount(totalAmount);
            mockOrder.setTotalCalories(totalCalories);

            if (courier != null)
                mockOrder.setCourier(courier);

            return orderRepository.save(mockOrder);
        } catch (Exception e) {
            System.err.println("Failed to create mock order with location: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

//    public Courier createCourier() {
//        String uniqueSuffix = String.valueOf(System.currentTimeMillis());
//
//        // Create associated User
//        User courierUser = createUser(
//                "Test Courier " + uniqueSuffix,
//                "courier" + uniqueSuffix,
//                "courier" + uniqueSuffix + "@deepfeed.com",
//                "test1234",
//                UserRole.COURIER);
//
//        Courier courier = new Courier();
//        courier.setUser(courierUser);
//        courier.setPhoneNumber("555-" + uniqueSuffix.substring(uniqueSuffix.length() - 7));
//        courier.setVehicleDetails("Electric Scooter");
//        courier.setAverageRating(4.7);
//        courier.setLatitude(39.92077); // Sample location: Ankara
//        courier.setLongitude(32.85411);
//        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE); // Overwrites UNAVAILABLE in @PrePersist
//
//        // Assign 1–3 random restaurants (IDs 1 to 3)
//        Random random = new Random();
//        int numberOfRestaurants = random.nextInt(3) + 1; // 1 to 3
//
//        for (int i = 0; i < numberOfRestaurants; i++) {
//            long restaurantId = i + 1;
//            Restaurant restaurant = restaurantRepository.findById(restaurantId)
//                    .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: ID " + restaurantId));
//            courier.addRestaurant(restaurant);
//        }
//
//        return courierRepository.save(courier);
//    }
public Courier createCourier(String name, String username, String email, String phoneNumber,
                             String vehicleDetails, double latitude, double longitude,
                             Long restaurantId) {
    String uniqueSuffix = String.valueOf(System.currentTimeMillis());

    // Fallbacks if values are null or empty
    name = (name == null || name.isEmpty()) ? "Test Courier " + uniqueSuffix : name;
    username = (username == null || username.isEmpty()) ? "courier" + uniqueSuffix : username;
    email = (email == null || email.isEmpty()) ? "courier" + uniqueSuffix + "@deepfeed.com" : email;
    phoneNumber = (phoneNumber == null || phoneNumber.isEmpty())
            ? "555-" + uniqueSuffix.substring(uniqueSuffix.length() - 7)
            : phoneNumber;

    // Create associated User
    User courierUser = createUser(name, username, email, "test1234", UserRole.COURIER);

    Courier courier = new Courier();
    courier.setUser(courierUser);
    courier.setPhoneNumber(phoneNumber);
    courier.setVehicleDetails(vehicleDetails != null ? vehicleDetails : "Electric Scooter");
    courier.setAverageRating(4.7);
    courier.setLatitude(latitude);
    courier.setLongitude(longitude);
    courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);

    // Assign single restaurant
    Restaurant restaurant = restaurantRepository.findById(restaurantId)
            .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: ID " + restaurantId));
    courier.addRestaurant(restaurant);

    return courierRepository.save(courier);
}


    public Courier addDefaultCourier() {
        User courierUser = userRepository.findByUsername("courier")
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setName("courier");
                    newUser.setUsername("courier");
                    newUser.setEmail("default_courier@deepfeed.com");
                    newUser.setPasswordHash("courier123");
                    newUser.setRole(UserRole.COURIER);
                    newUser.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                    return userRepository.save(newUser);
                });

        Courier courier = new Courier();
        courier.setUser(courierUser);
        courier.setVehicleDetails("Default vehicle details");
        courier.setAverageRating(4.5);
        courier.setPhoneNumber("555-123-1234");
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
        courier.setLatitude(39.92077); // Sample location: Ankara
        courier.setLongitude(32.85411);

        long restaurantId =  1;
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: ID " + restaurantId));
        courier.addRestaurant(restaurant);

        return courierRepository.save(courier);
    }
}