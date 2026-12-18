package com.foodhub.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class CreateFoodRequest {
    private String name;
    private String description;
    private BigDecimal price;
    private String category;
    private String dietaryType;
    private String dishType;
    private String imageUrl;
    private Boolean availability = true;
    private Integer prepTimeMinutes;
}
