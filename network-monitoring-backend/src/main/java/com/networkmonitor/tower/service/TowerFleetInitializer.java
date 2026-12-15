
package com.networkmonitor.tower.service;

import com.networkmonitor.tower.entity.Tower;
import com.networkmonitor.tower.repository.TowerRepository;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.*;

@Component
public class TowerFleetInitializer implements ApplicationRunner {

    private final TowerRepository towerRepository;

    private final Random random = new Random();

    private static final int TOWER_COUNT = 40;

    private final Map<String, List<String>> cityAreas = Map.of(
            "Chennai", List.of(
                    "Anna Nagar", "T Nagar", "Velachery",
                    "Adyar", "Tambaram", "OMR"
            ),
            "Hyderabad", List.of(
                    "Gachibowli", "Madhapur", "Kukatpally",
                    "Hitech City", "Miyapur", "Secunderabad"
            ),
            "Bengaluru", List.of(
                    "Whitefield", "Electronic City", "Marathahalli",
                    "Koramangala", "Indiranagar", "Hebbal"
            ),
            "Mumbai", List.of(
                    "Andheri", "Bandra", "Powai",
                    "Dadar", "Thane", "Navi Mumbai"
            ),
            "Delhi", List.of(
                    "Connaught Place", "Dwarka", "Rohini",
                    "Saket", "Karol Bagh", "Lajpat Nagar"
            ),
            "Coimbatore", List.of(
                    "Gandhipuram", "Peelamedu", "RS Puram",
                    "Singanallur", "Saravanampatti"
            ),
            "Pune", List.of(
                    "Hinjewadi", "Baner", "Wakad",
                    "Kothrud", "Viman Nagar"
            )
    );

    public TowerFleetInitializer(TowerRepository towerRepository) {
        this.towerRepository = towerRepository;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (towerRepository.count() > 0) {
            System.out.println(
                    "Existing tower fleet found. Skipping generation."
            );
            return;
        }

        List<Tower> towers = generateTowers();

        towerRepository.saveAll(towers);

        System.out.println(
                "Successfully generated " + towers.size() + " towers."
        );
    }

    private List<Tower> generateTowers() {

        List<Tower> towers = new ArrayList<>();

        List<String> cities = new ArrayList<>(cityAreas.keySet());

        for (int i = 1; i <= TOWER_COUNT; i++) {

            String city = cities.get(
                    (i - 1) % cities.size()
            );

            List<String> areas = cityAreas.get(city);

            String area = areas.get(
                    random.nextInt(areas.size())
            );

            String towerId = "TWR-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();

            Tower tower = Tower.builder()
                    .towerId(towerId)
                    .towerName(area + " Network Tower " + i)
                    .city(city)
                    .area(area)
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build();

            towers.add(tower);
        }

        return towers;
    }
}
