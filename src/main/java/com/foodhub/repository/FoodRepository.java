package com.foodhub.repository;

import com.foodhub.entity.Food;
import com.foodhub.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByShop(Shop shop);
    List<Food> findByShopAndDeletedFalse(Shop shop);
    List<Food> findByShopId(Long shopId);
    List<Food> findByShopIdAndAvailabilityTrue(Long shopId);
    List<Food> findByShopIdAndDeletedFalse(Long shopId);
    List<Food> findByShopIdAndAvailabilityTrueAndDeletedFalse(Long shopId);
    List<Food> findByCategory(Food.Category category);
    List<Food> findByCategoryAndAvailabilityTrue(Food.Category category);
    List<Food> findByCategoryAndAvailabilityTrueAndDeletedFalse(Food.Category category);

    @Query("SELECT f FROM Food f WHERE f.deleted = false AND (LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(f.description) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(COALESCE(f.dishType, '')) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Food> searchByName(@Param("query") String query);

    @Query("SELECT f FROM Food f WHERE f.deleted = false AND LOWER(CAST(f.category AS string)) LIKE LOWER(CONCAT('%', :category, '%')) " +
           "AND f.availability = true")
    List<Food> findByCategory(@Param("category") String category);

    @Query("SELECT f FROM Food f WHERE f.deleted = false AND f.availability = true " +
           "AND (LOWER(COALESCE(f.dishType, '')) LIKE LOWER(CONCAT('%', :dishType, '%')) " +
           "OR LOWER(f.name) LIKE LOWER(CONCAT('%', :dishType, '%')))")
    List<Food> findByDishTypeFilter(@Param("dishType") String dishType);

    @Query("SELECT f FROM Food f JOIN FETCH f.shop s LEFT JOIN FETCH s.shopOwner " +
           "WHERE f.deleted = false AND f.availability = true")
    List<Food> findAllAvailableWithShop();

    @Query("SELECT f FROM Food f JOIN FETCH f.shop " +
           "WHERE f.shop.id = :shopId AND f.availability = true AND f.deleted = false")
    List<Food> findByShopIdAvailableWithShop(@Param("shopId") Long shopId);

    @Query("SELECT f.shop.id, COUNT(f) FROM Food f " +
           "WHERE f.availability = true AND f.deleted = false GROUP BY f.shop.id")
    List<Object[]> countAvailableFoodsGroupedByShop();

    long countByShopId(Long shopId);
    long countByShopIdAndDeletedFalse(Long shopId);
    long countByShopIdAndAvailabilityTrue(Long shopId);
    long countByShopIdAndAvailabilityTrueAndDeletedFalse(Long shopId);
}
