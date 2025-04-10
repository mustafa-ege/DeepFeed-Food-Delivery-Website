package com.deepfeed.backend;

import com.deepfeed.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication  // Marks this class as a Spring Boot application
public class DeepfeedApplication implements CommandLineRunner {

	@Autowired
	private UserService userService;  // Injecting the UserService

	public static void main(String[] args) {
		SpringApplication.run(DeepfeedApplication.class, args);  // Start the Spring Boot application
	}

	// This method is automatically called when the application starts
	@Override
	public void run(String... args) throws Exception {
		// Add a default user to the database
		userService.addDefaultUser();
		System.out.println("Default user added to the database!");
	}
}
