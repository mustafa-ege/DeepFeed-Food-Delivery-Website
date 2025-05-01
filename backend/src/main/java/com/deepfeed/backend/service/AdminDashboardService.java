package com.deepfeed.backend.service;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private DiscountRepository discountRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // User stats
        List<User> allUsers = userRepository.findAll();
        stats.put("users", allUsers.size());

        // Users by role
        Map<String, Integer> usersByRole = countUsersByRole(allUsers);
        stats.put("usersByRole", usersByRole);

        // Restaurant stats
        List<Restaurant> restaurants = restaurantRepository.findAll();
        stats.put("restaurants", restaurants.size());

        // Order stats
        List<Order> allOrders = orderRepository.findAll();
        stats.put("orders", allOrders.size());

        // Active orders (not delivered or cancelled)
        long activeOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.DELIVERED 
                       && o.getOrderStatus() != OrderStatus.CANCELLED
                       && o.getOrderStatus() != OrderStatus.REJECTED)
                .count();
        stats.put("activeOrders", activeOrders);

        // Courier stats
        List<Courier> couriers = courierRepository.findAll();
        stats.put("couriers", couriers.size());

        // Active couriers
        long activeCouriers = couriers.stream()
                .filter(c -> c.getAvailabilityStatus() == CourierAvailabilityStatus.AVAILABLE)
                .count();
        stats.put("activeCouriers", activeCouriers);

        // Revenue calculations
        Map<String, BigDecimal> revenue = calculateRevenue(allOrders);
        stats.put("revenue", revenue);

        // Popular restaurants
        List<Map<String, Object>> popularRestaurants = getPopularRestaurants(restaurants, allOrders);
        stats.put("popularRestaurants", popularRestaurants);

        // Orders by status
        Map<String, Integer> ordersByStatus = countOrdersByStatus(allOrders);
        stats.put("ordersByStatus", ordersByStatus);

        // Discount stats
        List<Discount> discounts = discountRepository.findAll();
        stats.put("discounts", discounts.size());

        // Active discounts
        long activeDiscounts = discounts.stream()
                .filter(d -> d.isActive() && 
                       (d.getEndDate() == null || 
                        d.getEndDate().isAfter(LocalDateTime.now())))
                .count();
        stats.put("activeDiscounts", activeDiscounts);

        // Recent orders
        List<Map<String, Object>> recentOrders = getRecentOrders(allOrders);
        stats.put("recentOrders", recentOrders);

        // System alerts (mock for now - would come from actual monitoring in real system)
        List<Map<String, Object>> systemAlerts = generateSystemAlerts(allOrders, restaurants);
        stats.put("systemAlerts", systemAlerts);

        return stats;
    }

    private Map<String, Integer> countUsersByRole(List<User> users) {
        Map<String, Integer> roleCount = new HashMap<>();
        
        // Initialize counts for all roles
        for (UserRole role : UserRole.values()) {
            roleCount.put(role.name(), 0);
        }
        
        // Count users by role
        for (User user : users) {
            String roleName = user.getRole().name();
            roleCount.put(roleName, roleCount.getOrDefault(roleName, 0) + 1);
        }
        
        return roleCount;
    }

    private Map<String, BigDecimal> calculateRevenue(List<Order> orders) {
        Map<String, BigDecimal> revenue = new HashMap<>();
        
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(today.getDayOfWeek().getValue() - 1);
        LocalDate monthStart = today.withDayOfMonth(1);
        
        BigDecimal dailyRevenue = calculateRevenueForPeriod(orders, 
            today.atStartOfDay(), today.plusDays(1).atStartOfDay());
        
        BigDecimal weeklyRevenue = calculateRevenueForPeriod(orders, 
            weekStart.atStartOfDay(), weekStart.plusDays(7).atStartOfDay());
        
        BigDecimal monthlyRevenue = calculateRevenueForPeriod(orders, 
            monthStart.atStartOfDay(), monthStart.plusMonths(1).atStartOfDay());
        
        revenue.put("daily", dailyRevenue);
        revenue.put("weekly", weeklyRevenue);
        revenue.put("monthly", monthlyRevenue);
        
        return revenue;
    }

    private BigDecimal calculateRevenueForPeriod(List<Order> orders, LocalDateTime start, LocalDateTime end) {
        Timestamp startTs = Timestamp.valueOf(start);
        Timestamp endTs = Timestamp.valueOf(end);
        
        return orders.stream()
            .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
            .filter(o -> o.getDeliveredAt() != null && 
                   o.getDeliveredAt().after(startTs) && 
                   o.getDeliveredAt().before(endTs))
            .map(Order::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<Map<String, Object>> getPopularRestaurants(List<Restaurant> restaurants, List<Order> allOrders) {
        // Group orders by restaurant and count
        Map<Long, Long> orderCountByRestaurant = allOrders.stream()
            .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
            .collect(Collectors.groupingBy(
                o -> o.getRestaurant().getId(),
                Collectors.counting()
            ));
        
        // Create list of restaurants with their order counts
        return restaurants.stream()
            .map(r -> {
                Map<String, Object> restaurantData = new HashMap<>();
                restaurantData.put("name", r.getName());
                restaurantData.put("orders", orderCountByRestaurant.getOrDefault(r.getId(), 0L));
                restaurantData.put("rating", r.getAverageRating() == null ? 0 : r.getAverageRating());
                return restaurantData;
            })
            .sorted((r1, r2) -> Long.compare(
                (Long) r2.get("orders"), 
                (Long) r1.get("orders")
            ))
            .limit(5)
            .collect(Collectors.toList());
    }

    private Map<String, Integer> countOrdersByStatus(List<Order> orders) {
        Map<String, Integer> statusCount = new HashMap<>();
        
        // Initialize counts for all statuses
        for (OrderStatus status : OrderStatus.values()) {
            statusCount.put(status.name(), 0);
        }
        
        // Count orders by status
        for (Order order : orders) {
            String statusName = order.getOrderStatus().name();
            statusCount.put(statusName, statusCount.getOrDefault(statusName, 0) + 1);
        }
        
        return statusCount;
    }

    private List<Map<String, Object>> getRecentOrders(List<Order> allOrders) {
        return allOrders.stream()
            .sorted(Comparator.comparing(Order::getPlacedAt).reversed())
            .limit(5)
            .map(o -> {
                Map<String, Object> orderData = new HashMap<>();
                orderData.put("id", o.getOrderId());
                orderData.put("customer", o.getCustomer().getUser().getName());
                orderData.put("restaurant", o.getRestaurant().getName());
                orderData.put("total", o.getTotalAmount());
                orderData.put("status", o.getOrderStatus().name());
                orderData.put("date", o.getPlacedAt().toString());
                return orderData;
            })
            .collect(Collectors.toList());
    }

    private List<Map<String, Object>> generateSystemAlerts(List<Order> orders, List<Restaurant> restaurants) {
        List<Map<String, Object>> alerts = new ArrayList<>();
        
        // Check for delayed orders (compare estimated delivery time to current time)
        long delayedOrders = orders.stream()
            .filter(o -> o.getOrderStatus() == OrderStatus.PICKED_UP)
            .filter(o -> o.getEstimatedDeliveryTime() != null && 
                   o.getEstimatedDeliveryTime().before(new Timestamp(System.currentTimeMillis())))
            .count();
        
        if (delayedOrders > 0) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("id", 1);
            alert.put("type", "warning");
            alert.put("message", delayedOrders + " orders are currently delayed past their estimated delivery time");
            alert.put("date", new Timestamp(System.currentTimeMillis()).toString());
            alerts.add(alert);
        }
        
        // Check for inactive restaurants (no orders in last 30 days)
        LocalDate thirtyDaysAgo = LocalDate.now().minusDays(30);
        Timestamp thirtyDaysAgoTs = Timestamp.valueOf(thirtyDaysAgo.atStartOfDay());
        
        Set<Long> activeRestaurantIds = orders.stream()
            .filter(o -> o.getPlacedAt().after(thirtyDaysAgoTs))
            .map(o -> o.getRestaurant().getId())
            .collect(Collectors.toSet());
        
        long inactiveRestaurants = restaurants.stream()
            .filter(r -> !activeRestaurantIds.contains(r.getId()))
            .count();
        
        if (inactiveRestaurants > 0) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("id", 2);
            alert.put("type", "info");
            alert.put("message", inactiveRestaurants + " restaurants have not received orders in the last 30 days");
            alert.put("date", new Timestamp(System.currentTimeMillis()).toString());
            alerts.add(alert);
        }
        
        return alerts;
    }
} 