package com.deepfeed.backend;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class RestaurantControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Test
    void testCreateAndGetRestaurant() throws Exception {
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Test Eatery");
        restaurant.setAddress("42 Main Street");
        restaurant.setContactInfo("test@example.com");
        restaurant.setDescription("Sample restaurant");
        restaurant.setAddressId(1);
        restaurant.setPhoneNumber("555-111-2222");
        restaurant.setCuisineType("Sushi");
        restaurant.setDeliveryRange(5);
        restaurant.setBusinessHours("9-9");
        restaurant.setStatus("OPEN");
        restaurant.setUserId(1L);

        mockMvc.perform(post("/api/restaurants")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(restaurant)))
                .andExpect(status().isCreated())  // fixed here
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.name").value("Test Eatery"));
    }

    @Test
    void testAddAndGetMenuItemForRestaurant() throws Exception {
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Pasta Place");
        restaurant.setAddress("123 Noodle Lane");
        restaurant.setContactInfo("pasta@example.com");
        restaurant.setDescription("Italian food");
        restaurant.setAddressId(2);
        restaurant.setPhoneNumber("555-222-3333");
        restaurant.setCuisineType("Italian");
        restaurant.setDeliveryRange(10);
        restaurant.setBusinessHours("10-10");
        restaurant.setStatus("OPEN");
        restaurant.setUserId(1L);
        restaurant = restaurantRepository.save(restaurant);

        MenuItem menuItem = new MenuItem();
        menuItem.setName("Spaghetti");
        menuItem.setDescription("Classic pasta");
        menuItem.setPrice(9.99f);
        menuItem.setCalories(600);
        menuItem.setAllergens("Gluten");
        menuItem.setCategory("Main");
        menuItem.setIsAvailable(true);
        menuItem.setImageUrl("https://example.com/spaghetti.jpg");
        menuItem.setUserId(1L);

        mockMvc.perform(post("/api/restaurants/" + restaurant.getId() + "/menu-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(menuItem)))
                .andExpect(status().isCreated())  // fixed here
                .andExpect(jsonPath("$.name").value("Spaghetti"));

        mockMvc.perform(get("/api/restaurants/" + restaurant.getId() + "/menu-items"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThan(0))));
    }

    @Test
    void testGetAllRestaurants() throws Exception {
        mockMvc.perform(get("/api/restaurants"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", isA(List.class)));
    }
}
