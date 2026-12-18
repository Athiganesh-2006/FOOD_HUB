package com.foodhub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShopOwnerDashboardDTO {
    private long totalFoodItems;
    private long availableFoodItems;
    private long pendingOrders;
    private long acceptedOrders;
    private long rejectedOrders;

    // Fulfillment pipeline counts (shop-scoped, excluding rejected)
    private long placedOrders;
    private long preparingOrders;
    private long readyForPickupOrders;
    private long completedOrders;

    // Profit / revenue analytics (shop-scoped, excluding rejected)
    private BigDecimal totalRevenue;
    private BigDecimal todayProfit;
    private BigDecimal yesterdayProfit;
    private double profitChangePercent;
    private long todayOrderCount;
    private long yesterdayOrderCount;

    // Recent orders for this shop (items & totals scoped to this shop)
    private List<OrderDTO> recentOrders;
}
