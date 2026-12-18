package com.foodhub;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@SpringBootApplication
public class FoodHubApplication {
    public static void main(String[] args) {
        loadEnvFile();
        SpringApplication.run(FoodHubApplication.class, args);
    }

    /**
     * Loads backend/.env into System properties before Spring Boot initializes,
     * regardless of whether the IDE launches from repo root, backend/, or elsewhere.
     */
    private static void loadEnvFile() {
        List<Path> candidates = new ArrayList<>();
        candidates.add(Paths.get(".env"));
        candidates.add(Paths.get("backend", ".env"));
        candidates.add(Paths.get("..", ".env"));
        candidates.add(Paths.get("..", "backend", ".env"));

        try {
            Path codeLocation = Paths.get(
                    FoodHubApplication.class.getProtectionDomain().getCodeSource().getLocation().toURI());
            Path dir = Files.isDirectory(codeLocation) ? codeLocation : codeLocation.getParent();
            for (int i = 0; i < 6 && dir != null; i++) {
                candidates.add(dir.resolve(".env"));
                candidates.add(dir.resolve("backend").resolve(".env"));
                dir = dir.getParent();
            }
        } catch (Exception ignored) {
        }

        for (Path candidate : candidates) {
            try {
                Path normalized = candidate.toAbsolutePath().normalize();
                if (Files.isRegularFile(normalized)) {
                    for (String line : Files.readAllLines(normalized, StandardCharsets.UTF_8)) {
                        String trimmed = line.trim();
                        if (trimmed.isEmpty() || trimmed.startsWith("#")) continue;
                        int eq = trimmed.indexOf('=');
                        if (eq <= 0) continue;
                        String key = trimmed.substring(0, eq).trim();
                        String value = trimmed.substring(eq + 1).trim();
                        if ((value.startsWith("\"") && value.endsWith("\""))
                                || (value.startsWith("'") && value.endsWith("'"))) {
                            value = value.substring(1, value.length() - 1);
                        }
                        if (System.getenv(key) == null && System.getProperty(key) == null) {
                            System.setProperty(key, value);
                        }
                    }
                    return;
                }
            } catch (Exception ignored) {
            }
        }
    }

    @Bean
    CommandLineRunner initDatabase(JdbcTemplate jdbcTemplate) {
        return args -> {
            try {
                jdbcTemplate.execute("ALTER TABLE foods ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE");
                jdbcTemplate.execute("ALTER TABLE foods ADD COLUMN IF NOT EXISTS dietary_type VARCHAR(20) NOT NULL DEFAULT 'VEG'");
                jdbcTemplate.execute("ALTER TABLE foods ADD COLUMN IF NOT EXISTS dish_type VARCHAR(100)");
                jdbcTemplate.execute("UPDATE foods SET deleted = false WHERE deleted IS NULL");
                jdbcTemplate.execute("UPDATE foods SET dietary_type = 'VEG' WHERE dietary_type IS NULL");
            } catch (Exception ignored) {
            }
        };
}
}
