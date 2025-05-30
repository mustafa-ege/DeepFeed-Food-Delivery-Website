package com.deepfeed.backend;

import com.deepfeed.backend.service.*;
import com.deepfeed.backend.model.User;

import me.paulschwarz.springdotenv.DotenvPropertySource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.ConfigurableEnvironment;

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

	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(DeepfeedApplication.class);

		// Add dotenv integration to be able to read from the .env file
		app.addInitializers(applicationContext -> {
			ConfigurableEnvironment env = applicationContext.getEnvironment();
			DotenvPropertySource.addToEnvironment(env); //
		});

		app.run(args); // Start app normally

	}
		
	// This method is automatically called when the application starts
	@Override
	public void run(String... args) throws Exception {
		// Add default data to the database
		
		// Add a default user
		User user = userService.addDefaultUser();
		System.out.println("Default user added to the database!");

		customerService.addDefaultCustomer(user.getId(),"Hacettepe University");


		// We no longer add a default menu item
	}
}
