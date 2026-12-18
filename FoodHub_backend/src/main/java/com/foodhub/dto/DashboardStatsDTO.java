package com.foodhub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {
    private long totalCustomers;
    private long totalShops;
    private long totalShopOwners;
    private long totalOrders;
    private long totalFoods;
    private long activeShops;
    private BigDecimal totalRevenue;
    private List<OrderDTO> recentOrders;
}
