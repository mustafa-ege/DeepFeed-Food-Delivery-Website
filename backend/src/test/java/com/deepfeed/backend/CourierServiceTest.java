package com.deepfeed.backend;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.service.AdminCourierService;
import com.deepfeed.backend.service.AdminCourierServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class CourierServiceTest {

    @Mock
    private CourierRepository courierRepository;

    @InjectMocks
    private AdminCourierServiceImpl courierService; // Use the concrete implementation

    private Courier courier;

    @BeforeEach
    public void setUp() {
        courier = new Courier();
        courier.setId(1L);
        courier.setAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
        courier.setVehicleDetails("Car");
        courier.setAverageRating(4.5);
        courier.setCreatedAt(LocalDateTime.now());
        courier.setCurrentLocation("Location A");
    }

    @Test
    public void testAddCourier() {
        when(courierRepository.save(any(Courier.class))).thenReturn(courier);

        Courier result = courierService.addCourier(courier);

        assertNotNull(result);
        assertEquals(courier.getId(), result.getId());
        verify(courierRepository, times(1)).save(any(Courier.class));
    }

    @Test
    public void testGetAllCouriers() {
        List<Courier> couriers = Collections.singletonList(courier);
        when(courierRepository.findAll()).thenReturn(couriers);

        List<Courier> result = courierService.getAllCouriers();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(courier.getId(), result.get(0).getId());
        verify(courierRepository, times(1)).findAll();
    }

    @Test
    public void testGetCourierById() {
        when(courierRepository.findById(1L)).thenReturn(Optional.of(courier));

        Optional<Courier> result = courierService.getCourierById(1L);

        assertTrue(result.isPresent());
        assertEquals(courier.getId(), result.get().getId());
        verify(courierRepository, times(1)).findById(1L);
    }

    @Test
    public void testGetCouriersByAvailabilityStatus() {
        List<Courier> couriers = Collections.singletonList(courier);
        when(courierRepository.findByAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE)).thenReturn(couriers);

        List<Courier> result = courierService.getCouriersByAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(courierRepository, times(1)).findByAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
    }

//    @Test
//    public void testUpdateCourierAvailability() {
//        when(courierRepository.findById(1L)).thenReturn(Optional.of(courier));
//        when(courierRepository.save(any(Courier.class))).thenReturn(courier);
//
//        Courier updatedCourier = courierService.updateCourierAvailability(1L, CourierAvailabilityStatus.AVAILABLE);
//
//        assertNotNull(updatedCourier);
//        assertEquals(CourierAvailabilityStatus.AVAILABLE, updatedCourier.getAvailabilityStatus());
//        verify(courierRepository, times(1)).save(any(Courier.class));
//    }

}
