package com.deepfeed.backend;

import com.deepfeed.backend.service.CourierService;
import com.deepfeed.backend.service.UserService;
import com.deepfeed.backend.service.RestaurantService;
import com.deepfeed.backend.service.MenuItemService;
import com.deepfeed.backend.model.Restaurant;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication  // Marks this class as a Spring Boot application
public class DeepfeedApplication implements CommandLineRunner {

	@Autowired
	private UserService userService;  // Injecting the UserService
	
	@Autowired
	private RestaurantService restaurantService;  // Injecting the RestaurantService
	
	@Autowired
	private MenuItemService menuItemService;  // Injecting the MenuItemService

	@Autowired
	private CourierService courierService;  // Injecting the MenuItemService

	public static void main(String[] args) {
		SpringApplication.run(DeepfeedApplication.class, args);  // Start the Spring Boot application
	}

	// This method is automatically called when the application starts
	@Override
	public void run(String... args) throws Exception {
		// Add default data to the database
		
		// Add a default user
		userService.addDefaultUser();
		System.out.println("Default user added to the database!");
		
		// Add a default restaurant
		Restaurant defaultRestaurant = restaurantService.addDefaultRestaurant();
		System.out.println("Default restaurant added to the database!");
		
		// Add a default menu item for the restaurant
		menuItemService.addDefaultMenuItem(defaultRestaurant.getId());
		System.out.println("Default menu item added to the database!");

		courierService.addDefaultCourier();
	}
}
