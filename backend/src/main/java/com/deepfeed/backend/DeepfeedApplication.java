package com.deepfeed.backend;

import com.deepfeed.backend.service.*;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.service.*;
import com.deepfeed.backend.model.Restaurant;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication  // Marks this class as a Spring Boot application
public class DeepfeedApplication implements CommandLineRunner {

	@Autowired
	private CustomerService customerService;

	@Autowired
	private UserService userService;  // Injecting the UserService
	
	@Autowired
	private RestaurantService restaurantService;  // Injecting the RestaurantService
	
	@Autowired
	private MenuItemService menuItemService;  // Injecting the MenuItemService

	@Autowired
	private CourierUserService courierUserService;  // Injecting the CourierUserService

	@Autowired
	private AdminCourierService adminCourierService;  // Injecting the courierService
	public static void main(String[] args) {
		SpringApplication.run(DeepfeedApplication.class, args);  // Start the Spring Boot application
	}

	// This method is automatically called when the application starts
	@Override
	public void run(String... args) throws Exception {
		// Add default data to the database
		
		// Add a default user
		User user = userService.addDefaultUser();
		System.out.println("Default user added to the database!");

		customerService.addDefaultCustomer(user.getId(),"Hacettepe University");

		/*// Add a default restaurant
		Restaurant defaultRestaurant = restaurantService.addDefaultRestaurant();
		menuItemService.addDefaultMenuItems(defaultRestaurant.getId());

		System.out.println("Default restaurant added to the database!");*/

		adminCourierService.addDefaultCourier();

		// We no longer add a default menu item
	}
}
