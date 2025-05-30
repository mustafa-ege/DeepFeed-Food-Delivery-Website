package com.deepfeed.backend.config;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.*;
import com.deepfeed.backend.repository.*;
import com.deepfeed.backend.service.CourierService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.mindrot.jbcrypt.BCrypt;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.sql.Timestamp;
import java.util.List;
import java.util.Random;
import java.util.concurrent.TimeUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.Collections;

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
    private DiscountRepository discountRepository;
    
    @Autowired
    private CourierService courierService;
    
    @Autowired
    private ReviewRepository reviewRepository;
    // Define a constant for the placeholder image (used as fallback)
    private static final String PLACEHOLDER_IMAGE_URL = "uploads/cc83fdd3-2597-44d8-98ca-d2b62a5fa16c.jpg";

    // Map of food items to their image URLs
    private static final Map<String, String> FOOD_IMAGES = createFoodImageMap();

    private static Map<String, String> createFoodImageMap() {
        Map<String, String> imageMap = new HashMap<>();

        // Image URLs generated from the Python script
        imageMap.put("classic_burger", "uploads/adf3096a-3cfb-4c87-a6bf-8e03712614fb.jpg");
        imageMap.put("cheeseburger", "uploads/483348f2-2329-4563-896c-02fb7b399abf.jpg");
        imageMap.put("deluxe_burger", "uploads/0bfe26e4-10fe-4311-96dd-c4d98ce09cbe.jpg");
        imageMap.put("french_fries", "uploads/b276953c-351a-4c3f-9294-0cf6da3536f2.jpg");
        imageMap.put("onion_rings", "uploads/957e1527-f987-4d87-951f-69d11801bb89.jpg");
        imageMap.put("soda", "uploads/591ab763-0e2d-4744-84f8-15f08e6320f9.jpg");
        imageMap.put("milkshake", "uploads/3439d9d2-5acd-4145-b897-23f83622ae0a.jpg");
        imageMap.put("ice_cream", "uploads/43e5f1da-3a9e-4a95-ab2b-314046c4e894.jpg");
        imageMap.put("chocolate_cake", "uploads/912ae3bb-2f4c-4b75-876f-d3c0d6d03f65.jpg");
        imageMap.put("bruschetta", "uploads/89cd095c-2e2d-44f3-8e0c-2f87303f420a.jpg");
        imageMap.put("mozzarella_sticks", "uploads/b667b0ba-2aa7-4e34-9ba4-7b9308532632.jpg");
        imageMap.put("grilled_salmon", "uploads/16f04e26-c7fe-47d6-914b-31c22b4f1898.jpg");
        imageMap.put("pasta_primavera", "uploads/98f5a0b4-598d-43d5-830d-11e667cbdbc6.jpg");
        imageMap.put("wine", "uploads/f354777d-1cd8-4e30-9865-9abfd861e587.jpg");
        imageMap.put("craft_beer", "uploads/b04bdabf-62c5-4e4e-a92c-7a2698225f77.jpg");
        imageMap.put("tiramisu", "uploads/752b6d9f-6a9d-4047-83fa-6b7c3b9157fc.jpg");
        imageMap.put("cheesecake", "uploads/c02ddf34-8b99-4890-8f3e-5027fd171d97.jpg");
        imageMap.put("daily_special", "uploads/c1a05f2d-baba-4c48-8ea5-f121728823dc.jpg");
        imageMap.put("seasonal_item", "uploads/87e21d79-efdc-4c6d-a778-829e7499efed.jpg");
        imageMap.put("chefs_special", "uploads/3225df45-9895-4e00-a803-2e88ce948a9d.jpg");
        imageMap.put("seasonal_salad", "uploads/329d9f8c-b587-4d4d-a087-e83f024fe1f2.jpg");
        imageMap.put("soup", "uploads/ff6a5497-394b-4fed-98d8-d6769e5c653c.jpg");
        imageMap.put("lunch_plate", "uploads/6285bba4-c00c-4cde-b349-17692b054e21.jpg");
        imageMap.put("vegetarian_option", "uploads/1657148e-2433-4fbe-9124-22991e3fe794.jpg");
        imageMap.put("sandwich", "uploads/bbf5e419-33fe-4023-b059-bc374c28506c.jpg");
        imageMap.put("fruit_cup", "uploads/70804847-e2e5-4cdc-a366-d4718f29ada2.jpg");
        imageMap.put("pastry", "uploads/b9a6047e-1ba7-4f96-8d91-053bc1205d58.jpg");
        imageMap.put("coffee", "uploads/68b47b72-21dd-400f-830a-57c34faa0465.jpg");
        imageMap.put("tea", "uploads/ce9f2134-1c2b-4f44-bb93-bbad2149c6d2.jpg");
        imageMap.put("hot_chocolate", "uploads/2bdbdc56-9872-4e65-aa37-ec758dbb9a68.jpg");
        imageMap.put("iced_coffee", "uploads/818ce49c-6859-49c5-a2a3-100a60086cf3.jpg");
        imageMap.put("lemonade", "uploads/20246f6d-161f-4b50-99e1-302d0f91fbcb.jpg");
        imageMap.put("water", "uploads/ae336526-0bf3-4e56-a756-a2557b40355a.jpg");
        imageMap.put("weekly_special", "uploads/d4991f5e-e424-4dc3-90ee-8d0a29313990.jpg");
        imageMap.put("student_meal_deal", "uploads/4271e779-7fc4-4a2a-ac0a-408bd4fea877.jpg");

        // Asian food items (after running the updated download_images.py script)
        // Note: These are placeholder UUIDs. After running the script, replace with actual UUIDs.
        imageMap.put("sushi_roll", "uploads/8132408d-5031-4cb8-a801-1d1319cd78e8.jpg");
        imageMap.put("nigiri_sushi", "uploads/0f5f76c5-dd43-461d-8514-dd4e8571238f.jpg");
        imageMap.put("sashimi", "uploads/9c0082eb-007b-4677-af5e-2e0367c9f1b3.jpg");
        imageMap.put("miso_soup", "uploads/f2bf2e1d-7594-47d9-b29c-fc7dac615e19.jpg");
        imageMap.put("tempura", "uploads/fc1431a0-8877-4185-a19b-91339da8c33d.jpg");
        imageMap.put("pad_thai", "uploads/a2d31512-7dc3-437d-b884-41b3125b1e82.jpg");
        imageMap.put("fried_rice", "uploads/cdec0603-c1fc-4dd4-8ea9-4f021765013b.jpg");
        imageMap.put("spring_rolls", "uploads/b6ccae04-3e3c-4e01-98b1-fc1daecd50d8.jpg");
        imageMap.put("dumplings", "uploads/23a8b98f-1189-41af-8c10-0fe37812ed1b.jpg");
        imageMap.put("pho", "uploads/068f3073-a5bc-43ee-9d73-88ce3724c212.jpg");
        imageMap.put("bibimbap", "uploads/8b6b96d1-73dc-42f1-9dd5-a06d26152b62.jpg");
        imageMap.put("kimchi", "uploads/9ef4a3f1-a94b-4772-b754-3d87c1b34394.jpg");
        imageMap.put("bulgogi", "uploads/9b2d1e4c-8d42-41de-9780-58f2176ae3dc.jpg");
        imageMap.put("ramen", "uploads/f7c5edda-1748-4c20-8d00-e82783dfece7.jpg");
        imageMap.put("bao_buns", "uploads/47884b8b-1c21-43cd-ab13-107fc6db2cd8.jpg");
        imageMap.put("chicken_teriyaki", "uploads/378bb983-db40-4fab-9384-1aee3e8fa724.jpg");
        imageMap.put("matcha_ice_cream", "uploads/f52ea77a-40ad-42a9-963a-ca456a50908a.jpg");
        imageMap.put("bubble_tea", "uploads/7958bf8a-2bdb-4adb-b51d-146ab7654d27.jpg");
        imageMap.put("nasi_goreng", "uploads/c08448c4-0068-4091-b733-b3cdc5d403bc.jpg");
        imageMap.put("curry", "uploads/ac11a0d6-8027-4970-a9f0-f076d3db706e.jpg");

        return imageMap;
    }

    // Helper method to get image URL for a specific food item
    private String getImageUrl(String foodKey) {
        return FOOD_IMAGES.getOrDefault(foodKey, PLACEHOLDER_IMAGE_URL);
    }

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            // Check if the database has required initial data
            // We'll check both users and categories to determine if initialization is needed
            boolean hasCategories = categoryRepository.count() > 0;
            boolean hasUsers = userRepository.count() > 0;
            boolean hasMenuItems = menuItemRepository.count() > 0;
            boolean hasOrders = orderRepository.count() > 0;
            boolean hasDiscounts = discountRepository.count() > 0;

            // Only skip initialization if we have all the necessary data
            if (hasCategories && hasUsers && hasMenuItems && hasOrders && hasDiscounts) {
                System.out.println("Database already contains complete data, skipping initialization");
                return;
            }

            // If we're missing any data, perform a clean initialization
            if (!hasCategories || !hasUsers || !hasMenuItems || !hasOrders || !hasDiscounts) {
                System.out.println("Database is missing some required data, performing initialization");

                // Clear existing data for a clean initialization
                menuItemRepository.deleteAll();
                categoryRepository.deleteAll();
                restaurantRepository.deleteAll();
                restaurantOwnerRepository.deleteAll();
                customerRepository.deleteAll();
                courierRepository.deleteAll();
                discountRepository.deleteAll();
                orderRepository.deleteAll();
                reviewRepository.deleteAll();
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

            // Create a low trust score restaurant for owner3
            Restaurant lowTrustRestaurant = createRestaurant(ownerUser3.getId(), "Budget Bites", "789 Low Trust St, Foodville", "Fast Food,American", 0.0f, 2.0);
            if (lowTrustRestaurant == null) return;

            // Add the low trust restaurant to owner3's list
            addRestaurantToOwner(owner3, lowTrustRestaurant.getId());

            // Create restaurants for the first owner
            Restaurant restaurant = createRestaurant(ownerUser.getId(), "DeepFeed Demo Restaurant", "123 Restaurant St, Foodville", "American,Burgers", 3.8f, 8.0);
            if (restaurant == null) return;

            Restaurant restaurant3 = createRestaurant(ownerUser.getId(), "Hacettepe University Cafeteria", "Hacettepe University Campus, Ankara", "Mediterranean", 3.2f, 7.0);
            if (restaurant3 == null) return;

            // Create a new Asian restaurant for the default owner
            Restaurant asianRestaurant = createRestaurant(ownerUser.getId(), "Asian Fusion Delight", "456 Main Street, Foodville", "Asian,Japanese,Korean,Thai", 4.2f, 9.0);
            if (asianRestaurant == null) return;

            // Create a second restaurant for owner2
            Restaurant restaurant2 = createRestaurant(ownerUser2.getId(), "Second Owner's Restaurant", "456 Restaurant St, Foodville", "East Asian", 4.9f, 6.0);
            if (restaurant2 == null) return;

            // Add the restaurants to the first owner's list
            addRestaurantToOwner(owner, restaurant.getId());
            addRestaurantToOwner(owner, restaurant3.getId());
            addRestaurantToOwner(owner, asianRestaurant.getId());

            // Add the second restaurant to owner2's list
            addRestaurantToOwner(owner2, restaurant2.getId());

            // Add favorite restaurants for the default customer
            customer.getFavoriteRestaurants().add(asianRestaurant);
            customer.getFavoriteRestaurants().add(restaurant);
            customerRepository.save(customer);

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
                        getImageUrl("classic_burger"), true, true, burgers.getId(), restaurant.getId());
                createMenuItem("Cheeseburger", "Classic burger with American cheese", 10.99f, 750,
                        getImageUrl("cheeseburger"), true, false, burgers.getId(), restaurant.getId());
                createMenuItem("Deluxe Burger", "Premium beef with bacon, cheese, and avocado", 14.99f, 950,
                        getImageUrl("deluxe_burger"), true, true, burgers.getId(), restaurant.getId());
            }

            if (sides != null) {
                System.out.println("Adding sides menu items to first restaurant...");
                createMenuItem("French Fries", "Crispy golden fries", 3.99f, 400,
                        getImageUrl("french_fries"), true, false, sides.getId(), restaurant.getId());
                createMenuItem("Onion Rings", "Battered and fried onion rings", 4.99f, 450,
                        getImageUrl("onion_rings"), true, false, sides.getId(), restaurant.getId());
            }

            if (drinks != null) {
                System.out.println("Adding drinks menu items to first restaurant...");
                createMenuItem("Soda", "Cola, Lemon-lime, or Root Beer", 2.49f, 200,
                        getImageUrl("soda"), true, false, drinks.getId(), restaurant.getId());
                createMenuItem("Milkshake", "Vanilla, Chocolate, or Strawberry", 5.99f, 650,
                        getImageUrl("milkshake"), true, true, drinks.getId(), restaurant.getId());
            }

            if (desserts != null) {
                System.out.println("Adding dessert menu items to first restaurant...");
                createMenuItem("Ice Cream", "Two scoops of vanilla ice cream", 3.99f, 350,
                        getImageUrl("ice_cream"), true, false, desserts.getId(), restaurant.getId());
                createMenuItem("Chocolate Cake", "Rich chocolate cake with frosting", 6.99f, 550,
                        getImageUrl("chocolate_cake"), true, false, desserts.getId(), restaurant.getId());
            }

            // Create menu items for second restaurant
            if (appetizers != null) {
                System.out.println("Adding appetizer menu items to second restaurant...");
                createMenuItem("Bruschetta", "Toasted bread with tomatoes and herbs", 7.99f, 320,
                        getImageUrl("bruschetta"), true, true, appetizers.getId(), restaurant2.getId());
                createMenuItem("Mozzarella Sticks", "Breaded and fried cheese sticks", 6.99f, 450,
                        getImageUrl("mozzarella_sticks"), true, false, appetizers.getId(), restaurant2.getId());
            }

            if (mains != null) {
                System.out.println("Adding main course menu items to second restaurant...");
                createMenuItem("Grilled Salmon", "Fresh salmon with lemon and herbs", 18.99f, 550,
                        getImageUrl("grilled_salmon"), true, true, mains.getId(), restaurant2.getId());
                createMenuItem("Pasta Primavera", "Pasta with seasonal vegetables", 14.99f, 680,
                        getImageUrl("pasta_primavera"), true, false, mains.getId(), restaurant2.getId());
            }

            if (beverages != null) {
                System.out.println("Adding beverage menu items to second restaurant...");
                createMenuItem("House Wine", "Red or white wine by the glass", 8.99f, 150,
                        getImageUrl("wine"), true, false, beverages.getId(), restaurant2.getId());
                createMenuItem("Craft Beer", "Local brewery selection", 6.99f, 200,
                        getImageUrl("craft_beer"), true, true, beverages.getId(), restaurant2.getId());
            }

            if (sweets != null) {
                System.out.println("Adding dessert menu items to second restaurant...");
                createMenuItem("Tiramisu", "Classic Italian dessert", 8.99f, 420,
                        getImageUrl("tiramisu"), true, true, sweets.getId(), restaurant2.getId());
                createMenuItem("Cheesecake", "New York style cheesecake", 7.99f, 480,
                        getImageUrl("cheesecake"), true, false, sweets.getId(), restaurant2.getId());
            }

            // Create some uncategorized items for first restaurant
            System.out.println("Adding uncategorized menu items to first restaurant...");
            createMenuItem("Daily Special", "Ask your server for today's special", 12.99f, null,
                    getImageUrl("daily_special"), true, false, null, restaurant.getId());
            createMenuItem("Seasonal Item", "Limited time offering", 8.99f, 400,
                    getImageUrl("seasonal_item"), true, true, null, restaurant.getId());

            // Create some uncategorized items for second restaurant
            System.out.println("Adding uncategorized menu items to second restaurant...");
            createMenuItem("Chef's Special", "Special creation by our chef", 22.99f, null,
                    getImageUrl("chefs_special"), true, true, null, restaurant2.getId());
            createMenuItem("Seasonal Salad", "Fresh local ingredients", 9.99f, 280,
                    getImageUrl("seasonal_salad"), true, false, null, restaurant2.getId());

            // Create Categories for the third restaurant (Cafeteria)
            System.out.println("Creating categories for cafeteria restaurant...");
            Category dailyMenu = createCategory("Daily Menu", "Today's specials", 1, restaurant3.getId());
            Category snacks = createCategory("Snacks", "Quick bites", 2, restaurant3.getId());
            Category hotDrinks = createCategory("Hot Drinks", "Coffee and tea", 3, restaurant3.getId());
            Category coldDrinks = createCategory("Cold Drinks", "Refreshing beverages", 4, restaurant3.getId());

            // Create Categories for the Asian restaurant
            System.out.println("Creating categories for Asian restaurant...");
            Category sushi = createCategory("Sushi & Sashimi", "Fresh Japanese delicacies", 1, asianRestaurant.getId());
            Category noodles = createCategory("Noodles & Rice", "Asian staples", 2, asianRestaurant.getId());
            Category appetizersAsian = createCategory("Asian Appetizers", "Small plates to start", 3, asianRestaurant.getId());
            Category dessertsAsian = createCategory("Asian Desserts", "Sweet Asian treats", 4, asianRestaurant.getId());
            Category drinksAsian = createCategory("Asian Beverages", "Unique Asian drinks", 5, asianRestaurant.getId());

            // Create menu items for the cafeteria
            if (dailyMenu != null) {
                System.out.println("Adding daily menu items to cafeteria...");
                createMenuItem("Soup of the Day", "Freshly made soup", 3.50f, 180,
                        getImageUrl("soup"), true, false, dailyMenu.getId(), restaurant3.getId());
                createMenuItem("Lunch Plate", "Main dish with sides", 8.99f, 650,
                        getImageUrl("lunch_plate"), true, true, dailyMenu.getId(), restaurant3.getId());
                createMenuItem("Vegetarian Option", "Plant-based main dish", 7.99f, 450,
                        getImageUrl("vegetarian_option"), true, false, dailyMenu.getId(), restaurant3.getId());
            }

            if (snacks != null) {
                System.out.println("Adding snack items to cafeteria...");
                createMenuItem("Sandwich", "Fresh bread with fillings", 5.50f, 350,
                        getImageUrl("sandwich"), true, false, snacks.getId(), restaurant3.getId());
                createMenuItem("Fruit Cup", "Assorted seasonal fruits", 3.99f, 120,
                        getImageUrl("fruit_cup"), true, true, snacks.getId(), restaurant3.getId());
                createMenuItem("Pastry", "Freshly baked goods", 2.50f, 280,
                        getImageUrl("pastry"), true, false, snacks.getId(), restaurant3.getId());
            }

            if (hotDrinks != null) {
                System.out.println("Adding hot drink items to cafeteria...");
                createMenuItem("Coffee", "Freshly brewed coffee", 2.00f, 5,
                        getImageUrl("coffee"), true, true, hotDrinks.getId(), restaurant3.getId());
                createMenuItem("Tea", "Variety of teas", 1.50f, 0,
                        getImageUrl("tea"), true, false, hotDrinks.getId(), restaurant3.getId());
                createMenuItem("Hot Chocolate", "Rich and creamy", 2.50f, 150,
                        getImageUrl("hot_chocolate"), true, false, hotDrinks.getId(), restaurant3.getId());
            }

            if (coldDrinks != null) {
                System.out.println("Adding cold drink items to cafeteria...");
                createMenuItem("Iced Coffee", "Chilled coffee with ice", 3.00f, 80,
                        getImageUrl("iced_coffee"), true, false, coldDrinks.getId(), restaurant3.getId());
                createMenuItem("Lemonade", "Freshly squeezed lemonade", 2.50f, 120,
                        getImageUrl("lemonade"), true, true, coldDrinks.getId(), restaurant3.getId());
                createMenuItem("Water", "Bottled mineral water", 1.00f, 0,
                        getImageUrl("water"), true, false, coldDrinks.getId(), restaurant3.getId());
            }

            // Create some uncategorized items for cafeteria
            System.out.println("Adding uncategorized menu items to cafeteria...");
            createMenuItem("Weekly Special", "Ask server for details", 9.99f, null,
                    getImageUrl("weekly_special"), true, true, null, restaurant3.getId());
            createMenuItem("Student Meal Deal", "Budget-friendly combination", 6.99f, 750,
                    getImageUrl("student_meal_deal"), true, false, null, restaurant3.getId());

            // Create Categories for Budget Bites
            System.out.println("Creating categories for Budget Bites restaurant...");
            Category valueMeals = createCategory("Value Meals", "Affordable meal deals", 1, lowTrustRestaurant.getId());
            Category budgetBurgers = createCategory("Budget Burgers", "Tasty burgers at low prices", 2, lowTrustRestaurant.getId());
            Category budgetSides = createCategory("Sides", "Inexpensive sides", 3, lowTrustRestaurant.getId());
            Category budgetDrinks = createCategory("Drinks", "Refreshing beverages", 4, lowTrustRestaurant.getId());

            // Create menu items for Budget Bites
            if (valueMeals != null) {
                System.out.println("Adding value meal items to Budget Bites...");
                createMenuItem("Budget Meal #1", "Burger, fries and drink", 5.99f, 850,
                        getImageUrl("cheeseburger"), true, true, valueMeals.getId(), lowTrustRestaurant.getId());
                createMenuItem("Budget Meal #2", "Chicken sandwich, fries and drink", 5.49f, 800,
                        getImageUrl("sandwich"), true, true, valueMeals.getId(), lowTrustRestaurant.getId());
                createMenuItem("Family Pack", "4 burgers, 2 large fries, 4 drinks", 15.99f, 2400,
                        getImageUrl("daily_special"), true, false, valueMeals.getId(), lowTrustRestaurant.getId());
            }

            if (budgetBurgers != null) {
                System.out.println("Adding burger items to Budget Bites...");
                createMenuItem("Basic Burger", "Simple beef patty with ketchup", 1.99f, 450,
                        getImageUrl("classic_burger"), true, true, budgetBurgers.getId(), lowTrustRestaurant.getId());
                createMenuItem("Budget Cheeseburger", "Basic burger with cheese", 2.49f, 520,
                        getImageUrl("cheeseburger"), true, true, budgetBurgers.getId(), lowTrustRestaurant.getId());
                createMenuItem("Double Stack", "Two patties with cheese", 3.49f, 750,
                        getImageUrl("deluxe_burger"), true, false, budgetBurgers.getId(), lowTrustRestaurant.getId());
            }

            if (budgetSides != null) {
                System.out.println("Adding side items to Budget Bites...");
                createMenuItem("Small Fries", "Crispy potato fries", 0.99f, 250,
                        getImageUrl("french_fries"), true, true, budgetSides.getId(), lowTrustRestaurant.getId());
                createMenuItem("Large Fries", "Bigger portion of our crispy fries", 1.49f, 400,
                        getImageUrl("french_fries"), true, false, budgetSides.getId(), lowTrustRestaurant.getId());
                createMenuItem("Onion Rings", "Breaded and fried onion rings", 1.29f, 320,
                        getImageUrl("onion_rings"), true, false, budgetSides.getId(), lowTrustRestaurant.getId());
            }

            if (budgetDrinks != null) {
                System.out.println("Adding drink items to Budget Bites...");
                createMenuItem("Fountain Drink", "Cola, Lemon-lime, or Root Beer", 0.99f, 150,
                        getImageUrl("soda"), true, true, budgetDrinks.getId(), lowTrustRestaurant.getId());
                createMenuItem("Budget Shake", "Vanilla or Chocolate", 1.99f, 420,
                        getImageUrl("milkshake"), true, false, budgetDrinks.getId(), lowTrustRestaurant.getId());
                createMenuItem("Coffee", "Hot black coffee", 0.79f, 5,
                        getImageUrl("coffee"), true, false, budgetDrinks.getId(), lowTrustRestaurant.getId());
            }

            // Create some uncategorized items for Budget Bites
            System.out.println("Adding uncategorized menu items to Budget Bites...");
            createMenuItem("Daily Special", "Rotating budget-friendly special", 3.99f, null,
                    getImageUrl("daily_special"), true, true, null, lowTrustRestaurant.getId());
            createMenuItem("Kids Meal", "Small burger, small fries, small drink, toy", 3.49f, 550,
                    getImageUrl("seasonal_item"), true, false, null, lowTrustRestaurant.getId());

            // Create menu items for the Asian restaurant
            System.out.println("Adding menu items to Asian restaurant...");

            // Sushi & Sashimi category
            if (sushi != null) {
                System.out.println("Adding Sushi & Sashimi menu items...");
                createMenuItem("Sushi Roll Combo", "Assortment of fresh rolls", 14.99f, 450,
                        getImageUrl("sushi_roll"), true, true, sushi.getId(), asianRestaurant.getId());
                createMenuItem("Nigiri Selection", "Chef's choice of nigiri sushi", 16.99f, 400,
                        getImageUrl("nigiri_sushi"), true, false, sushi.getId(), asianRestaurant.getId());
                createMenuItem("Sashimi Platter", "Thinly sliced fresh fish", 18.99f, 350,
                        getImageUrl("sashimi"), true, true, sushi.getId(), asianRestaurant.getId());
            }

            // Noodles & Rice category
            if (noodles != null) {
                System.out.println("Adding Noodles & Rice menu items...");
                createMenuItem("Pad Thai", "Thai stir-fried noodles with peanuts", 12.99f, 650,
                        getImageUrl("pad_thai"), true, true, noodles.getId(), asianRestaurant.getId());
                createMenuItem("Ramen", "Japanese noodle soup with pork", 13.99f, 720,
                        getImageUrl("ramen"), true, true, noodles.getId(), asianRestaurant.getId());
                createMenuItem("Pho", "Vietnamese beef noodle soup", 13.99f, 600,
                        getImageUrl("pho"), true, false, noodles.getId(), asianRestaurant.getId());
                createMenuItem("Bibimbap", "Korean mixed rice bowl", 14.99f, 750,
                        getImageUrl("bibimbap"), true, false, noodles.getId(), asianRestaurant.getId());
            }

            // Appetizers category
            if (appetizersAsian != null) {
                System.out.println("Adding Asian Appetizers menu items...");
                createMenuItem("Dumplings", "Steamed or fried with dipping sauce", 8.99f, 400,
                        getImageUrl("dumplings"), true, true, appetizersAsian.getId(), asianRestaurant.getId());
                createMenuItem("Bao Buns", "Steamed buns with savory filling", 8.99f, 450,
                        getImageUrl("bao_buns"), true, true, appetizersAsian.getId(), asianRestaurant.getId());
                createMenuItem("Edamame", "Steamed soybean pods with sea salt", 5.99f, 120,
                        getImageUrl("sashimi"), true, false, appetizersAsian.getId(), asianRestaurant.getId());
                createMenuItem("Vegetable Gyoza", "Pan-fried vegetable dumplings", 7.99f, 280,
                        getImageUrl("dumplings"), true, false, appetizersAsian.getId(), asianRestaurant.getId());
            }

            // Desserts category
            if (dessertsAsian != null) {
                System.out.println("Adding Asian Desserts menu items...");
                createMenuItem("Matcha Ice Cream", "Green tea flavored ice cream", 5.99f, 250,
                        getImageUrl("matcha_ice_cream"), true, true, dessertsAsian.getId(), asianRestaurant.getId());
                createMenuItem("Mochi Selection", "Assorted rice cake desserts", 6.99f, 220,
                        getImageUrl("nigiri_sushi"), true, false, dessertsAsian.getId(), asianRestaurant.getId());
                createMenuItem("Sweet Sesame Balls", "Fried glutinous rice balls with sweet filling", 5.99f, 300,
                        getImageUrl("sushi_roll"), true, false, dessertsAsian.getId(), asianRestaurant.getId());
            }

            // Drinks category
            if (drinksAsian != null) {
                System.out.println("Adding Asian Beverages menu items...");
                createMenuItem("Thai Iced Tea", "Sweet milk tea with spices", 3.99f, 200,
                        getImageUrl("tea"), true, false, drinksAsian.getId(), asianRestaurant.getId());
                createMenuItem("Japanese Sake", "Traditional rice wine", 7.99f, 150,
                        getImageUrl("pad_thai"), true, true, drinksAsian.getId(), asianRestaurant.getId());
                createMenuItem("Jasmine Tea", "Fragrant floral tea", 2.99f, 5,
                        getImageUrl("tea"), true, true, drinksAsian.getId(), asianRestaurant.getId());
            }

            // Uncategorized items
            System.out.println("Adding uncategorized menu items to Asian restaurant...");
            createMenuItem("Dragon Roll", "Signature sushi roll with eel and avocado", 16.99f, 480,
                    getImageUrl("sushi_roll"), true, true, null, asianRestaurant.getId());
            createMenuItem("Seafood Hot Pot", "Mix of fresh seafood in savory broth", 19.99f, 680,
                    getImageUrl("ramen"), true, true, null, asianRestaurant.getId());
            createMenuItem("Vegetable Tempura Bowl", "Assorted vegetables with rice", 11.99f, 520,
                    getImageUrl("bibimbap"), true, false, null, asianRestaurant.getId());

            System.out.println("Sample data has been initialized!");

            // Create multiple orders for owner1 and owner2
            System.out.println("Creating sample orders for restaurant owners...");

            Courier defaultCourier = addDefaultCourier();
            // random couriers
            Courier courier = createCourier(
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
            createMockOrder(customer, restaurant3, "Need utensils", OrderStatus.READY_FOR_PICKUP, null, defaultCourier);

            // Create order for the new Asian restaurant
            createMockOrder(customer, asianRestaurant, "Please include extra soy sauce and chopsticks", OrderStatus.CONFIRMED, null,defaultCourier);

            // Create orders for owner2's restaurant (restaurant 2)
            createMockOrder(customer, restaurant2, "Extra spicy please", OrderStatus.PENDING, null,defaultCourier);
            createMockOrder(customer, restaurant2, "Allergic to peanuts", OrderStatus.CONFIRMED, twoDaysAgo,defaultCourier);
            createMockOrder(customer, restaurant2, "Delivery instructions: Ring bell twice", OrderStatus.REJECTED, oneDayAgo,defaultCourier);
            createMockOrder(customer, restaurant2, "Special occasion - Birthday", OrderStatus.DELIVERED, new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(3)),defaultCourier);

            // Create orders for chat testing with courier assigned
            createMockOrderWithCourier(customer, restaurant, courier, "Chat test with courier assigned", OrderStatus.READY_FOR_PICKUP, null);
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

            // Initialize discounts
            initializeDiscounts();

            // Initialize reviews
            initializeReviews(customer);
            
            // Add some unrated test orders
            addUnratedTestOrders(customer);

            System.out.println("Sample data initialization complete!");
        };
    }

    private void addUnratedTestOrders(Customer customer) {
        System.out.println("Creating unrated test orders for review testing...");
        
        try {
            // Get all restaurants
            List<Restaurant> restaurants = restaurantRepository.findAll();
            if (restaurants.isEmpty()) {
                System.err.println("No restaurants found to create test orders");
                return;
            }
            
            // Get all couriers
            List<Courier> couriers = courierRepository.findAll();
            if (couriers.isEmpty()) {
                System.err.println("No couriers found to create test orders");
                return;
            }
            
            // Number of reviews to add per restaurant - random between 5-20
            Random random = new Random();
            
            // Create 5 unrated test orders
            for (int i = 0; i < 5; i++) {
                // Select random restaurant and courier
                Restaurant restaurant = restaurants.get(i % restaurants.size());
                Courier courier = couriers.get(i % couriers.size());
                
                // Create timestamp for n days ago (1-5 days)
                Timestamp timestamp = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(i + 1));
                
                // Create the delivered order
                Order testOrder = createMockOrderWithLocation(
                    customer, 
                    restaurant, 
                    "Test order ready for review #" + (i + 1), 
                    OrderStatus.DELIVERED, 
                    timestamp, 
                    courier,
                    39.92 + (Math.random() * 0.1), 
                    32.85 + (Math.random() * 0.1)
                );
                
                if (testOrder != null) {
                    // Set the order as delivered
                    testOrder.setOrderStatus(OrderStatus.DELIVERED);
                    testOrder.setPickedUpAt(new Timestamp(timestamp.getTime() + TimeUnit.HOURS.toMillis(1)));
                    testOrder.setDeliveredAt(new Timestamp(timestamp.getTime() + TimeUnit.HOURS.toMillis(2)));
                    orderRepository.save(testOrder);
                    
                    System.out.println("Created unrated test order #" + testOrder.getOrderId() + 
                        " for restaurant " + restaurant.getName() + 
                        " delivered by courier " + courier.getUser().getName());
                }
            }
            
            // Create additional rated test orders for each restaurant to increase review counts
            System.out.println("Creating additional rated test orders to increase review counts...");
            
            for (Restaurant restaurant : restaurants) {
                String restaurantName = restaurant.getName();
                // Random number of reviews between 5-20 per restaurant
                int reviewsPerRestaurant = 5 + random.nextInt(16);
                System.out.println("Creating " + reviewsPerRestaurant + " additional orders/reviews for " + restaurantName);
                
                // Create orders with varying ratings based on restaurant type
                for (int i = 0; i < reviewsPerRestaurant; i++) {
                    // Select a courier randomly
                    Courier courier = couriers.get(i % couriers.size());
                    
                    // Create random timestamp between 1-120 days ago
                    long daysAgo = 1 + random.nextInt(120);
                    Timestamp timestamp = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(daysAgo));
                    
                    // Create the delivered order
                    Order testOrder = createMockOrderWithLocation(
                        customer, 
                        restaurant, 
                        "Additional test order for " + restaurantName + " #" + (i + 1), 
                        OrderStatus.DELIVERED, 
                        timestamp, 
                        courier,
                        39.92 + (Math.random() * 0.1), 
                        32.85 + (Math.random() * 0.1)
                    );
                    
                    if (testOrder != null) {
                        // Set the order as delivered with proper timestamps
                        testOrder.setOrderStatus(OrderStatus.DELIVERED);
                        testOrder.setAcceptedAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(10)));
                        testOrder.setPickedUpAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(30)));
                        testOrder.setDeliveredAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(50)));
                        orderRepository.save(testOrder);
                        
                        // Create a review with rating based on restaurant type
                        Review review = new Review();
                        review.setCustomer(customer);
                        review.setOrder(testOrder);
                        review.setRestaurant(restaurant);
                        
                        // Different rating distributions based on restaurant name
                        int rating;
                        if (restaurantName.contains("Asian Fusion")) {
                            // Asian Fusion gets mostly high ratings (4-5 stars)
                            rating = 4 + (random.nextInt(100) < 70 ? 1 : 0);
                        } else if (restaurantName.contains("DeepFeed Demo")) {
                            // Demo restaurant gets mixed ratings (3-5 stars)
                            rating = 3 + random.nextInt(3);
                        } else if (restaurantName.contains("Hacettepe")) {
                            // Cafeteria gets varied ratings (2-5 stars)
                            rating = 2 + random.nextInt(4);
                        } else if (restaurantName.contains("Budget")) {
                            // Budget Bites gets high ratings (4-5 stars) to maintain 4.8 average
                            rating = 4 + (random.nextInt(100) < 80 ? 1 : 0); 
                        } else {
                            // Other restaurants get normal distribution
                            int[] possibleRatings = {1, 2, 3, 4, 5};
                            int[] weights = {5, 10, 20, 40, 25}; // Weighting: more 4s, then 5s, then 3s, etc.
                            
                            int totalWeight = 0;
                            for (int weight : weights) totalWeight += weight;
                            
                            int randomValue = random.nextInt(totalWeight);
                            int weightSum = 0;
                            rating = 3; // Default fallback
                            
                            for (int j = 0; j < weights.length; j++) {
                                weightSum += weights[j];
                                if (randomValue < weightSum) {
                                    rating = possibleRatings[j];
                                    break;
                                }
                            }
                        }
                        
                        review.setRating(rating);
                        
                        // Set comment based on rating
                        String[] positiveComments = {
                            "Excellent food and quick delivery!",
                            "Great service, will order again!",
                            "Food was fresh and delicious!",
                            "One of my favorite places to order from!",
                            "Perfectly cooked and packaged well.",
                            "Restaurant exceeded my expectations!",
                            "Outstanding quality and portion size.",
                            "Best meal I've had in months!",
                            "Prompt delivery and fantastic food.",
                            "The food was amazing, highly recommend!"
                        };
                        
                        String[] averageComments = {
                            "Food was okay, delivery was on time.",
                            "Average food but good service.",
                            "Not bad, but could be better.",
                            "Decent meal for the price.",
                            "Food was good but arrived lukewarm.",
                            "Standard quality, nothing special.",
                            "Expected better taste, but service was good.",
                            "Satisfactory experience overall.",
                            "Food was fine, delivery took longer than expected.",
                            "Adequate portion size, taste was average."
                        };
                        
                        String[] negativeComments = {
                            "Food was cold when it arrived.",
                            "Order was incorrect and took too long.",
                            "Very disappointing experience.",
                            "Would not recommend or order again.",
                            "Poor quality for the price paid.",
                            "Food was undercooked and bland.",
                            "Terrible experience from start to finish.",
                            "Had to throw away most of the food.",
                            "Delivery was late and food was not as described.",
                            "Worst meal I've ordered in a long time."
                        };
                        
                        String comment;
                        if (rating >= 4) {
                            comment = positiveComments[random.nextInt(positiveComments.length)];
                        } else if (rating == 3) {
                            comment = averageComments[random.nextInt(averageComments.length)];
                        } else {
                            comment = negativeComments[random.nextInt(negativeComments.length)];
                        }
                        
                        review.setComment(comment);
                        review.setCreatedAt(new Timestamp(testOrder.getDeliveredAt().getTime() + TimeUnit.HOURS.toMillis(
                            random.nextInt(48) + 1))); // 1-48 hours after delivery
                        review.setReviewType("RESTAURANT");
                        reviewRepository.save(review);
                        
                        // Also create courier review for most orders
                        if (random.nextDouble() < 0.7) { // 70% chance of courier review
                            Review courierReview = new Review();
                            courierReview.setCustomer(customer);
                            courierReview.setOrder(testOrder);
                            courierReview.setCourier(courier);
                            
                            // Courier rating doesn't always match restaurant rating
                            int courierRating;
                            if (rating >= 4) {
                                courierRating = 4 + random.nextInt(2); // 4-5
                            } else if (rating == 3) {
                                courierRating = 3 + random.nextInt(3); // 3-5
                            } else {
                                courierRating = 2 + random.nextInt(4); // 2-5
                            }
                            
                            courierReview.setRating(courierRating);
                            
                            // Simple courier comments
                            String[] courierComments = {
                                "Fast and friendly delivery!",
                                "Courier was professional and on time.",
                                "Delivery was quick, courier was polite.",
                                "Great communication from the courier.",
                                "Driver was friendly and helpful.",
                                "Delivery was a bit late, but courier was nice.",
                                "Food was well-protected during transit.",
                                "Courier found my address without any issues.",
                                "Delivery person was prompt and courteous.",
                                "Excellent service from the courier!"
                            };
                            
                            courierReview.setComment(courierComments[random.nextInt(courierComments.length)]);
                            courierReview.setCreatedAt(new Timestamp(review.getCreatedAt().getTime() + 
                                TimeUnit.MINUTES.toMillis(random.nextInt(30)))); // 0-30 minutes after restaurant review
                            courierReview.setReviewType("COURIER");
                            reviewRepository.save(courierReview);
                        }
                    }
                }
            }
            
            // Update all restaurant and courier ratings
            System.out.println("Updating all restaurant and courier ratings...");
            for (Restaurant restaurant : restaurants) {
                updateRestaurantRating(restaurant.getId());
            }
            
            // For couriers, add 3-10 reviews each (if they don't have enough already)
            for (Courier courier : couriers) {
                List<Review> existingCourierReviews = reviewRepository.findByCourierId(courier.getId());
                int existingCount = existingCourierReviews.size();
                int targetCount = 3 + random.nextInt(8); // 3-10 reviews
                
                if (existingCount < targetCount) {
                    int additionalNeeded = targetCount - existingCount;
                    System.out.println("Adding " + additionalNeeded + " additional reviews for courier " + courier.getUser().getName());
                    
                    // Find a random restaurant for each review
                    List<Restaurant> availableRestaurants = courier.getRegisteredRestaurants().stream().toList();
                    if (availableRestaurants.isEmpty()) {
                        availableRestaurants = restaurants;
                    }
                    
                    for (int i = 0; i < additionalNeeded; i++) {
                        Restaurant restaurant = availableRestaurants.get(i % availableRestaurants.size());
                        // Create a past order
                        long daysAgo = 1 + random.nextInt(90);
                        Timestamp timestamp = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(daysAgo));
                        
                        Order courierOrder = createMockOrderWithLocation(
                            customer,
                            restaurant,
                            "Additional order for courier review " + courier.getUser().getName() + " #" + (i + 1),
                            OrderStatus.DELIVERED,
                            timestamp,
                            courier,
                            39.92 + (random.nextDouble() * 0.1),
                            32.85 + (random.nextDouble() * 0.1)
                        );
                        
                        if (courierOrder != null) {
                            courierOrder.setAcceptedAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(10)));
                            courierOrder.setPickedUpAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(30)));
                            courierOrder.setDeliveredAt(new Timestamp(timestamp.getTime() + TimeUnit.MINUTES.toMillis(50)));
                            orderRepository.save(courierOrder);
                            
                            // Create courier review with good-to-average ratings (3-5 stars)
                            Review courierReview = new Review();
                            courierReview.setCustomer(customer);
                            courierReview.setOrder(courierOrder);
                            courierReview.setCourier(courier);
                            courierReview.setRating(3 + random.nextInt(3)); // 3-5 stars
                            courierReview.setComment("Courier review comment #" + (i+1));
                            courierReview.setCreatedAt(new Timestamp(courierOrder.getDeliveredAt().getTime() + 
                                TimeUnit.HOURS.toMillis(random.nextInt(24) + 1)));
                            courierReview.setReviewType("COURIER");
                            reviewRepository.save(courierReview);
                        }
                    }
                }
                updateCourierRating(courier.getId());
            }
            
            System.out.println("Successfully created additional test orders and reviews!");
            
        } catch (Exception e) {
            System.err.println("Error creating test orders: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // Helper methods to handle null values and exceptions

    private User createUser(String name, String username, String email, String password, UserRole role) {
        try {
            User user = new User();
            user.setName(name);
            user.setUsername(username);
            user.setEmail(email);
            user.setPasswordHash(BCrypt.hashpw(password, BCrypt.gensalt()));
            user.setRole(role);
            user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
            // Set all users created by DataInitializer as approved
            user.setApproved(true);
            user.setApprovedAt(new Timestamp(System.currentTimeMillis()));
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
        // Call the overloaded method with default value
        return createRestaurant(userId, name, address, "American,Burgers");
    }

    private Restaurant createRestaurant(Long userId, String name, String address, String cuisineType) {
        return createRestaurant(userId, name, address, cuisineType, null, null);
    }

    private Restaurant createRestaurant(Long userId, String name, String address, String cuisineType, Float averageRating, Double trustScore) {
        try {
            Restaurant restaurant = new Restaurant();
            restaurant.setName(name);
            restaurant.setAddress(address);
            restaurant.setContactInfo("555-123-4567");
            restaurant.setDescription("A demo restaurant for testing the DeepFeed application");
            restaurant.setUserId(userId);
            restaurant.setStatus("ACTIVE");
            restaurant.setCuisineType(cuisineType);
            restaurant.setDeliveryRange(10);
            restaurant.setBusinessHours("Mon-Fri: 10AM-10PM, Sat-Sun: 11AM-11PM");
            restaurant.setAverageRating(averageRating);
            restaurant.setTrustScore(trustScore);
            restaurant.setLatitude(39.92077); // Sample location: Ankara
            restaurant.setLongitude(32.85411);
            
            // Initialize with zero reviews - will be updated by updateRestaurantRating() later
            restaurant.setReviewCount(0);
            
            // Set dietary tags based on cuisine type
            List<String> tags = new ArrayList<>();

            // Mediterranean restaurant gets most dietary options
            if (cuisineType.contains("Mediterranean")) {
                tags.add("Halal");
                tags.add("Vegan");
                tags.add("Vegetarian");
                tags.add("Gluten-Free");
                tags.add("Lactose-Free"); // Many Mediterranean dishes are naturally dairy-free
            }
            // Asian restaurant gets specific dietary options
            else if (cuisineType.contains("Asian")) {
                tags.add("Halal"); // Added Halal tag
                if (cuisineType.contains("East Asian")) {
                    tags.add("Keto-Friendly");
                }
                tags.add("Gluten-Free"); // Many Asian dishes are naturally gluten-free
                tags.add("Vegetarian"); // Usually good vegetarian options
                tags.add("Lactose-Free"); // Many Asian dishes are naturally dairy-free
            }
            // American/Burgers restaurant
            else if (cuisineType.contains("American") || cuisineType.contains("Burgers")) {
                if (!name.equals("Budget Bites")) {
                    tags.add("Halal"); // Add Halal tag to all except Budget Bites
                }
                if (name.equals("Budget Bites")) {
                    tags.add("Lactose-Free");
                    tags.add("Keto-Friendly"); // Adding keto option for fast food place (protein-heavy options)
                }
                if (name.equals("DeepFeed Demo Restaurant")) {
                    tags.add("Vegetarian"); // Adding vegetarian options for the demo restaurant
                    tags.add("Gluten-Free"); // Adding gluten-free options
                }
            }

            restaurant.setAvailableTags(tags);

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

            // Set allergen information based on restaurant and menu item
            List<String> allergens = new ArrayList<>();
            Restaurant restaurant = restaurantRepository.findById(restaurantId).orElse(null);
            if (restaurant != null) {
                if (restaurant.getCuisineType().contains("Mediterranean")) {
                    allergens.add("vegan");
                    allergens.add("vegetarian");
                    allergens.add("gluten-free");
                    allergens.add("halal");
                    allergens.add("lactose-free");
                }
                else if (restaurant.getCuisineType().contains("Asian")) {
                    allergens.add("gluten-free");
                    allergens.add("vegetarian");
                    allergens.add("lactose-free");
                    if (restaurant.getCuisineType().contains("East Asian")) {
                        allergens.add("keto-friendly");
                    }
                }
                else if (restaurant.getCuisineType().contains("American") || restaurant.getCuisineType().contains("Burgers")) {
                    allergens.add("halal");
                    if (restaurant.getName().equals("Budget Bites")) {
                        allergens.add("lactose-free");
                        allergens.add("keto-friendly");
                    }
                    if (restaurant.getName().equals("DeepFeed Demo Restaurant")) {
                        allergens.add("vegetarian");
                        allergens.add("gluten-free");
                    }
                }
            }
            menuItem.setAllergens(String.join(",", allergens));

            if (categoryId != null) {
                menuItem.setCategory(categoryRepository.findById(categoryId).map(Category::getName).orElse("Unknown"));
            } else {
                menuItem.setCategory(null);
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

    private void createMockOrderWithCourier(Customer customer, Restaurant restaurant, Courier courier, String specialInstructions, OrderStatus status, Timestamp placedAtOverride) {
        try {
            System.out.println("Creating mock order with courier for customer: " + customer.getUser().getUsername() + " at restaurant: " + restaurant.getName() + " with status: " + status);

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
            mockOrder.setCourier(courier);
            mockOrder.setOrderStatus(status);
            mockOrder.setPaymentStatus(PaymentStatus.PAID);
            mockOrder.setDeliveryAddress("123 Mockingbird Lane");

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

            // Save order with items
            orderRepository.save(mockOrder);

            System.out.println("Mock order with courier created successfully for customer: " + customer.getUser().getUsername() +
                " at restaurant: " + restaurant.getName() + " with status: " + status);
        } catch (Exception e) {
            System.err.println("Failed to create mock order with courier: " + e.getMessage());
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

    private void initializeDiscounts() {
        System.out.println("Creating sample discounts...");

        // Welcome discount
        Discount welcomeDiscount = new Discount();
        welcomeDiscount.setName("Welcome Discount");
        welcomeDiscount.setCode("WELCOME25");
        welcomeDiscount.setPercentage(new BigDecimal("25.0"));
        welcomeDiscount.setMinimumOrderValue(new BigDecimal("20.0"));
        welcomeDiscount.setMaximumDiscountAmount(new BigDecimal("10.0"));
        welcomeDiscount.setStartDate(java.time.LocalDateTime.now().minusDays(30));
        welcomeDiscount.setEndDate(java.time.LocalDateTime.now().plusDays(60));
        welcomeDiscount.setActive(true);
        discountRepository.save(welcomeDiscount);

        // Summer special
        Discount summerDiscount = new Discount();
        summerDiscount.setName("Summer Special");
        summerDiscount.setCode("SUMMER15");
        summerDiscount.setPercentage(new BigDecimal("15.0"));
        summerDiscount.setMinimumOrderValue(new BigDecimal("30.0"));
        summerDiscount.setMaximumDiscountAmount(new BigDecimal("20.0"));
        summerDiscount.setStartDate(java.time.LocalDateTime.now());
        summerDiscount.setEndDate(java.time.LocalDateTime.now().plusDays(90));
        summerDiscount.setActive(true);
        discountRepository.save(summerDiscount);

        // Weekend discount
        Discount weekendDiscount = new Discount();
        weekendDiscount.setName("Weekend Deal");
        weekendDiscount.setCode("WEEKEND10");
        weekendDiscount.setPercentage(new BigDecimal("10.0"));
        weekendDiscount.setMinimumOrderValue(new BigDecimal("15.0"));
        weekendDiscount.setMaximumDiscountAmount(new BigDecimal("5.0"));
        weekendDiscount.setStartDate(java.time.LocalDateTime.now());
        weekendDiscount.setEndDate(java.time.LocalDateTime.now().plusMonths(3));
        weekendDiscount.setActive(true);
        discountRepository.save(weekendDiscount);

        // Expired discount
        Discount expiredDiscount = new Discount();
        expiredDiscount.setName("Spring Sale");
        expiredDiscount.setCode("SPRING20");
        expiredDiscount.setPercentage(new BigDecimal("20.0"));
        expiredDiscount.setMinimumOrderValue(new BigDecimal("25.0"));
        expiredDiscount.setMaximumDiscountAmount(new BigDecimal("15.0"));
        expiredDiscount.setStartDate(java.time.LocalDateTime.now().minusMonths(3));
        expiredDiscount.setEndDate(java.time.LocalDateTime.now().minusDays(10));
        expiredDiscount.setActive(false);
        discountRepository.save(expiredDiscount);

        System.out.println("Created 4 sample discounts");
    }

    private void initializeReviews(Customer customer) {
        System.out.println("Creating sample reviews...");
        
        try {
            // Get delivered orders to attach reviews to
            List<Order> deliveredOrders = orderRepository.findByOrderStatus(OrderStatus.DELIVERED);
            
            if (deliveredOrders.isEmpty()) {
                // Create a few more delivered orders to attach reviews to
                Restaurant restaurant1 = restaurantRepository.findById(1L).orElse(null);
                Restaurant restaurant2 = restaurantRepository.findById(2L).orElse(null);
                Restaurant restaurant3 = restaurantRepository.findById(3L).orElse(null);
                
                Courier courier1 = courierRepository.findById(1L).orElse(null);
                Courier courier2 = courierRepository.findById(2L).orElse(null);
                
                if (restaurant1 != null && customer != null) {
                    Timestamp threeDaysAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(3));
                    createMockOrder(customer, restaurant1, "Review test order 1", OrderStatus.DELIVERED, threeDaysAgo, courier1);
                    // Re-fetch delivered orders after creation
                    deliveredOrders = orderRepository.findByOrderStatus(OrderStatus.DELIVERED);
                }
                
                if (restaurant2 != null && customer != null) {
                    Timestamp fourDaysAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(4));
                    createMockOrder(customer, restaurant2, "Review test order 2", OrderStatus.DELIVERED, fourDaysAgo, courier2);
                    // Re-fetch delivered orders after creation
                    deliveredOrders = orderRepository.findByOrderStatus(OrderStatus.DELIVERED);
                }
                
                if (restaurant3 != null && customer != null) {
                    Timestamp fiveDaysAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(5));
                    createMockOrder(customer, restaurant3, "Review test order 3", OrderStatus.DELIVERED, fiveDaysAgo, courier1);
                    // Re-fetch delivered orders after creation
                    deliveredOrders = orderRepository.findByOrderStatus(OrderStatus.DELIVERED);
                }
                
                // Add specific orders for Budget Bites
                Restaurant budgetBites = restaurantRepository.findByName("Budget Bites").orElse(null);
                if (budgetBites != null && customer != null) {
                    Timestamp sixDaysAgo = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(6));
                    createMockOrder(customer, budgetBites, "Budget Bites test order", OrderStatus.DELIVERED, sixDaysAgo, courier2);
                    // Re-fetch delivered orders after creation
                    deliveredOrders = orderRepository.findByOrderStatus(OrderStatus.DELIVERED);
                }
            }
            
            // Add reviews for each delivered order
            for (Order order : deliveredOrders) {
                if (order.getRestaurant() != null) {
                    // Check if review already exists
                    if (!reviewRepository.existsByOrderOrderIdAndRestaurantIsNotNull(order.getOrderId())) {
                        // Create restaurant review
                        Review restaurantReview = new Review();
                        restaurantReview.setCustomer(customer);
                        restaurantReview.setOrder(order);
                        restaurantReview.setRestaurant(order.getRestaurant());
                        
                        // Random rating between 3 and 5
                        int rating = 3 + new Random().nextInt(3);
                        restaurantReview.setRating(rating);
                        
                        // Sample comments based on rating
                        String comment;
                        if (rating == 5) {
                            comment = "Excellent food and service! Would order again.";
                        } else if (rating == 4) {
                            comment = "Good food, arrived on time. Very satisfied.";
                        } else {
                            comment = "Decent food but delivery took a bit longer than expected.";
                        }
                        restaurantReview.setComment(comment);
                        
                        restaurantReview.setCreatedAt(new Timestamp(System.currentTimeMillis() - TimeUnit.HOURS.toMillis(new Random().nextInt(48))));
                        restaurantReview.setReviewType("RESTAURANT");
                        reviewRepository.save(restaurantReview);
                        
                        System.out.println("Added " + rating + " star review for " + order.getRestaurant().getName());
                    }
                }
                
                // Add courier review if courier exists and review doesn't exist yet
                if (order.getCourier() != null && !reviewRepository.existsByOrderOrderIdAndCourierIsNotNull(order.getOrderId())) {
                    Review courierReview = new Review();
                    courierReview.setCustomer(customer);
                    courierReview.setOrder(order);
                    courierReview.setCourier(order.getCourier());
                    
                    // Random rating between 3 and 5
                    int rating = 3 + new Random().nextInt(3);
                    courierReview.setRating(rating);
                    
                    // Sample comments based on rating
                    String comment;
                    if (rating == 5) {
                        comment = "Great delivery service! Very friendly courier.";
                    } else if (rating == 4) {
                        comment = "Delivery was on time and food was still hot.";
                    } else {
                        comment = "Delivery was okay, but the courier could have been more friendly.";
                    }
                    courierReview.setComment(comment);
                    
                    courierReview.setCreatedAt(new Timestamp(System.currentTimeMillis() - TimeUnit.HOURS.toMillis(new Random().nextInt(48))));
                    courierReview.setReviewType("COURIER");
                    reviewRepository.save(courierReview);
                    
                    System.out.println("Added " + rating + " star review for courier " + order.getCourier().getUser().getName());
                }
            }
            
            // Create a few more varied reviews to have a mix of ratings
            List<Restaurant> restaurants = restaurantRepository.findAll();
            List<Courier> couriers = courierRepository.findAll();
            
            for (Restaurant restaurant : restaurants) {
                // Skip if this restaurant already has reviews
                if (reviewRepository.findByRestaurantId(restaurant.getId()).size() >= 2) {
                    continue;
                }
                
                // Find orders that actually belong to this restaurant
                List<Order> restaurantOrders = deliveredOrders.stream()
                    .filter(o -> o.getRestaurant() != null && o.getRestaurant().getId().equals(restaurant.getId()))
                    .filter(o -> !reviewRepository.existsByOrderOrderIdAndRestaurantIsNotNull(o.getOrderId()))
                    .toList();
                
                if (restaurantOrders.isEmpty()) {
                    // Create new order for this restaurant if none exists
                    Timestamp oldTimestamp = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(new Random().nextInt(20) + 1));
                    // Use createMockOrderWithLocation which returns an Order
                    Order newOrder = createMockOrderWithLocation(
                        customer, 
                        restaurant, 
                        "Additional test order for review", 
                        OrderStatus.DELIVERED, 
                        oldTimestamp,
                        null,
                        39.92 + (Math.random() * 0.1), 
                        32.85 + (Math.random() * 0.1)
                    );
                    if (newOrder != null) {
                        restaurantOrders = Collections.singletonList(newOrder);
                    } else {
                        continue; // Skip if we couldn't create an order
                    }
                }
                
                // Add extra orders and reviews specifically for Budget Bites to match the 4.8 rating
                if (restaurant.getName().equals("Budget Bites")) {
                    // Create multiple additional orders for Budget Bites to support its high rating
                    for (int i = 0; i < 15; i++) {
                        Timestamp oldTimestamp = new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(new Random().nextInt(30) + 1));
                        Courier randomCourier = courierRepository.findAll().get(new Random().nextInt((int)courierRepository.count()));
                        
                        Order newOrder = createMockOrderWithLocation(
                            customer,
                            restaurant,
                            "Budget Bites order " + i,
                            OrderStatus.DELIVERED,
                            oldTimestamp,
                            randomCourier,
                            39.92 + (Math.random() * 0.1),
                            32.85 + (Math.random() * 0.1)
                        );
                        
                        if (newOrder != null) {
                            // Ensure order has proper delivery timestamps
                            newOrder.setAcceptedAt(new Timestamp(oldTimestamp.getTime() + TimeUnit.MINUTES.toMillis(15)));
                            newOrder.setPickedUpAt(new Timestamp(oldTimestamp.getTime() + TimeUnit.MINUTES.toMillis(30)));
                            newOrder.setDeliveredAt(new Timestamp(oldTimestamp.getTime() + TimeUnit.MINUTES.toMillis(45)));
                            orderRepository.save(newOrder);
                            
                            // Create high rating reviews for Budget Bites (mostly 5 stars to achieve 4.8 average)
                            Review review = new Review();
                            review.setCustomer(customer);
                            review.setOrder(newOrder);
                            review.setRestaurant(restaurant);
                            
                            // Create mostly 5-star reviews with some 4-stars to get 4.8 average
                            int rating = new Random().nextInt(100) < 80 ? 5 : 4;
                            review.setRating(rating);
                            
                            String comment;
                            if (rating == 5) {
                                comment = "Amazing value for money! Great fast food at budget prices.";
                            } else {
                                comment = "Good affordable food. Quick service and decent portions.";
                            }
                            review.setComment(comment);
                            
                            review.setCreatedAt(new Timestamp(oldTimestamp.getTime() + TimeUnit.HOURS.toMillis(2)));
                            review.setReviewType("RESTAURANT");
                            reviewRepository.save(review);
                            
                            // Add courier reviews for the same orders
                            if (randomCourier != null) {
                                Review courierReview = new Review();
                                courierReview.setCustomer(customer);
                                courierReview.setOrder(newOrder);
                                courierReview.setCourier(randomCourier);
                                
                                rating = 3 + new Random().nextInt(3);
                                courierReview.setRating(rating);
                                
                                if (rating == 5) {
                                    comment = "Fast delivery, very professional!";
                                } else if (rating == 4) {
                                    comment = "Good delivery, on time and friendly.";
                                } else {
                                    comment = "Delivery was okay, nothing special.";
                                }
                                courierReview.setComment(comment);
                                
                                courierReview.setCreatedAt(new Timestamp(oldTimestamp.getTime() + TimeUnit.HOURS.toMillis(3)));
                                courierReview.setReviewType("COURIER");
                                reviewRepository.save(courierReview);
                            }
                        }
                    }
                    
                    // Update the restaurant rating immediately after creating reviews
                    updateRestaurantRating(restaurant.getId());
                    
                    System.out.println("Created " + 15 + " additional reviews for Budget Bites to reach 4.8 average rating");
                }
                
                // Create 1-2 reviews for this restaurant with its own orders (for non-Budget Bites restaurants)
                else {
                    for (int i = 0; i < Math.min(1 + new Random().nextInt(2), restaurantOrders.size()); i++) {
                        Order order = restaurantOrders.get(i % restaurantOrders.size());
                        
                        Review review = new Review();
                        review.setCustomer(customer);
                        review.setOrder(order);
                        review.setRestaurant(restaurant);
                        
                        // More varied ratings (1-5)
                        int rating = 1 + new Random().nextInt(5);
                        review.setRating(rating);
                        
                        String comment;
                        switch (rating) {
                            case 1:
                                comment = "Very disappointing. Food was cold and order was wrong.";
                                break;
                            case 2:
                                comment = "Below average experience. Long wait time and food quality was not great.";
                                break;
                            case 3:
                                comment = "Average. Nothing special but nothing terrible either.";
                                break;
                            case 4:
                                comment = "Very good food and prompt delivery. Would recommend.";
                                break;
                            default:
                                comment = "Absolutely fantastic! One of the best meals I've had. Will definitely order again.";
                        }
                        review.setComment(comment);
                        
                        review.setCreatedAt(new Timestamp(System.currentTimeMillis() - TimeUnit.DAYS.toMillis(new Random().nextInt(30))));
                        review.setReviewType("RESTAURANT");
                        reviewRepository.save(review);
                        
                        System.out.println("Added proper " + rating + " star review for " + restaurant.getName() + " with order #" + order.getOrderId());
                    }
                }
            }
            
            // Generate more orders and reviews for couriers to ensure each has at least 3-5 reviews
            for (Courier courier : couriers) {
                // Get existing reviews for this courier
                List<Review> existingReviews = reviewRepository.findByCourierId(courier.getId());
                
                // Check if we need to add more reviews (aim for 3-5 reviews per courier)
                int targetReviewCount = 3 + new Random().nextInt(3); // 3-5 reviews
                int additionalReviewsNeeded = targetReviewCount - existingReviews.size();
                
                if (additionalReviewsNeeded > 0) {
                    // Find a random restaurant to assign to the order
                    List<Restaurant> availableRestaurants = courier.getRegisteredRestaurants().stream().toList();
                    if (availableRestaurants.isEmpty()) {
                        // Use any restaurant if courier has no registered restaurants
                        availableRestaurants = restaurantRepository.findAll();
                    }
                    
                    if (!availableRestaurants.isEmpty()) {
                        // Create additional orders and reviews
                        for (int i = 0; i < additionalReviewsNeeded; i++) {
                            Restaurant restaurant = availableRestaurants.get(i % availableRestaurants.size());
                            
                            // Create a delivered order in the past
                            Timestamp pastTimestamp = new Timestamp(System.currentTimeMillis() - 
                                                     TimeUnit.DAYS.toMillis(i + 1 + new Random().nextInt(30)));
                            
                            Order newOrder = createMockOrderWithLocation(
                                customer, 
                                restaurant, 
                                "Additional order for courier " + courier.getUser().getName(), 
                                OrderStatus.DELIVERED, 
                                pastTimestamp,
                                courier,
                                39.92 + (Math.random() * 0.1), 
                                32.85 + (Math.random() * 0.1)
                            );
                            
                            if (newOrder != null) {
                                // Ensure order has proper delivery timestamps
                                newOrder.setPickedUpAt(new Timestamp(pastTimestamp.getTime() + TimeUnit.HOURS.toMillis(1)));
                                newOrder.setDeliveredAt(new Timestamp(pastTimestamp.getTime() + TimeUnit.HOURS.toMillis(2)));
                                orderRepository.save(newOrder);
                                
                                // Create review for this courier with varied ratings
                                // Customize rating distribution based on courier name
                                int rating;
                                String courierName = courier.getUser().getName().toLowerCase();
                                
                                if (courierName.contains("fatma")) {
                                    // Fatma gets better ratings (4-5 stars mostly)
                                    rating = new Random().nextInt(100) < 70 ? 5 : 4;
                                } else if (courierName.contains("ali")) {
                                    // Ali gets mixed ratings (3-5 stars)
                                    rating = 3 + new Random().nextInt(3);
                                } else if (courierName.contains("ahmet")) {
                                    // Ahmet gets mostly average ratings (2-4 stars)
                                    rating = 2 + new Random().nextInt(3);
                                } else if (courierName.contains("veli")) {
                                    // Veli gets poor to mixed ratings (1-4 stars)
                                    rating = 1 + new Random().nextInt(4);
                                } else {
                                    // Other couriers get random ratings (1-5 stars)
                                    rating = 1 + new Random().nextInt(5);
                                }
                                
                                Review review = new Review();
                                review.setCustomer(customer);
                                review.setOrder(newOrder);
                                review.setCourier(courier);
                                review.setRating(rating);
                                
                                // Varied comments based on rating
                                String comment;
                                switch (rating) {
                                    case 1:
                                        comment = "Terrible delivery experience. Very late and unprofessional.";
                                        break;
                                    case 2:
                                        comment = "Poor service. Delivery was late and courier was not helpful.";
                                        break;
                                    case 3:
                                        comment = "Average delivery. Nothing special but got the job done.";
                                        break;
                                    case 4:
                                        comment = "Good service! Prompt delivery and friendly courier.";
                                        break;
                                    default:
                                        comment = "Exceptional courier service! Very professional and friendly.";
                                }
                                review.setComment(comment);
                                
                                review.setCreatedAt(new Timestamp(pastTimestamp.getTime() + TimeUnit.HOURS.toMillis(3)));
                                review.setReviewType("COURIER");
                                reviewRepository.save(review);
                                
                                System.out.println("Added " + rating + " star review for courier " + courier.getUser().getName());
                            }
                        }
                    }
                }
            }
            
            // Update restaurant and courier ratings
            for (Restaurant restaurant : restaurants) {
                updateRestaurantRating(restaurant.getId());
            }
            
            for (Courier courier : couriers) {
                updateCourierRating(courier.getId());
            }
            
            System.out.println("Created sample reviews complete!");
            
        } catch (Exception e) {
            System.err.println("Error creating sample reviews: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    private void updateRestaurantRating(Long restaurantId) {
        try {
            Restaurant restaurant = restaurantRepository.findById(restaurantId)
                    .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
            
            List<Review> reviews = reviewRepository.findByRestaurantId(restaurantId);
            
            if (reviews.isEmpty()) {
                return;
            }
            
            float sum = 0;
            for (Review review : reviews) {
                sum += review.getRating();
            }
            float average = sum / reviews.size();
            
            // Round to 1 decimal place
            float roundedAvg = Math.round(average * 10) / 10f;
            restaurant.setAverageRating(roundedAvg);
            restaurant.setReviewCount(reviews.size());
            
            restaurantRepository.save(restaurant);
            
            System.out.println("Updated " + restaurant.getName() + " rating to " + roundedAvg + " (" + reviews.size() + " reviews)");
            
        } catch (Exception e) {
            System.err.println("Error updating restaurant rating: " + e.getMessage());
        }
    }
    
    private void updateCourierRating(Long courierId) {
        try {
            Courier courier = courierRepository.findById(courierId)
                    .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
            
            List<Review> reviews = reviewRepository.findByCourierId(courierId);
            
            if (reviews.isEmpty()) {
                return;
            }
            
            float sum = 0;
            for (Review review : reviews) {
                sum += review.getRating();
            }
            float average = sum / reviews.size();
            
            // Set the review count to the actual number of reviews
            courier.setReviewCount(reviews.size());
            
            // Round to 1 decimal place
            float roundedAvg = Math.round(average * 10) / 10f;
            courier.setAverageRating(roundedAvg);
            
            courierRepository.save(courier);
            
            System.out.println("Updated courier " + courier.getUser().getName() + " rating to " + roundedAvg + " (" + reviews.size() + " reviews)");
            
        } catch (Exception e) {
            System.err.println("Error updating courier rating: " + e.getMessage());
        }
    }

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
        
        // Initialize with zero reviews instead of hardcoded values
        courier.setAverageRating(0.0);
        courier.setReviewCount(0);
        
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
                    newUser.setApproved(true);
                    newUser.setApprovedAt(new Timestamp(System.currentTimeMillis()));
                    newUser.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                    return userRepository.save(newUser);
                });

        Courier courier = new Courier();
        courier.setUser(courierUser);
        courier.setVehicleDetails("Default vehicle details");
        // Initialize with zero instead of hardcoded values
        courier.setAverageRating(0.0);
        courier.setReviewCount(0);
        courier.setPhoneNumber("555-123-1234");
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
        courier.setLatitude(39.92077);
        courier.setLongitude(32.85411);

        return courierRepository.save(courier);
    }
}