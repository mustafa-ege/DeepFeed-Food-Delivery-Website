package com.deepfeed.backend;

import com.deepfeed.backend.controller.CourierUserController;
import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.service.AdminCourierService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

public class CourierUserControllerTest {

    private MockMvc mockMvc; // Remove @Autowired here

    @Mock
    private AdminCourierService courierService;

    @InjectMocks
    private CourierUserController courierUserController; // Inject mocked service into controller

    private Courier courier;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this); // Initializes mocks

        courier = new Courier();
        courier.setId(1L);
        courier.setAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
        courier.setVehicleDetails("Car");
        courier.setAverageRating(4.5);
        courier.setCurrentLocation("Location A");

        // Set up the MockMvc manually with the controller
        mockMvc = MockMvcBuilders.standaloneSetup(courierUserController).build();
    }

    @Test
    public void testCreateCourier() throws Exception {
        when(courierService.addCourier(any(Courier.class))).thenReturn(courier);

        mockMvc.perform(post("/api/courier")
                        .contentType("application/json")
                        .content("{ \"vehicleDetails\": \"Car\", \"averageRating\": 4.5, \"currentLocation\": \"Location A\" }"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(courier.getId()));
    }

    @Test
    public void testGetCouriers() throws Exception {
        when(courierService.getAllCouriers()).thenReturn(List.of(courier));

        mockMvc.perform(get("/api/courier"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(courier.getId()));
    }

    @Test
    public void testGetCourierById() throws Exception {
        when(courierService.getCourierById(1L)).thenReturn(Optional.of(courier));

        mockMvc.perform(get("/api/courier/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(courier.getId()));
    }


//    @Test
//    public void testUpdateAvailability() throws Exception {
//        // Create a new courier with UPDATED status for the mock to return
//        Courier updatedCourier = new Courier();
//        updatedCourier.setId(1L);
//        updatedCourier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE); // This is key!
//        updatedCourier.setVehicleDetails("Car");
//        updatedCourier.setAverageRating(4.5);
//        updatedCourier.setCurrentLocation("Location A");
//
//        // Mock the service to return the UPDATED courier (with AVAILABLE status)
//        when(courierService.updateCourierAvailability(1L, CourierAvailabilityStatus.AVAILABLE))
//                .thenReturn(updatedCourier);
//
//        // Perform the PUT request
//        mockMvc.perform(put("/api/courier/{courierId}/availabilityStatus", 1L)
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content("{\"availabilityStatus\":\"AVAILABLE\"}"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.availabilityStatus").value("AVAILABLE"));
//    }

    @Test
    public void testGetCouriersByAvailabilityStatus() throws Exception {
        when(courierService.getCouriersByAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE)).thenReturn(List.of(courier));

        mockMvc.perform(get("/api/courier/availability/UNAVAILABLE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(courier.getId()));
    }
}
