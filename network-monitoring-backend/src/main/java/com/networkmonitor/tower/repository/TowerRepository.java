
package com.networkmonitor.tower.repository;

import com.networkmonitor.tower.entity.Tower;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TowerRepository extends JpaRepository<Tower, Long> {

    Optional<Tower> findByTowerId(String towerId);

    boolean existsByTowerId(String towerId);

    List<Tower> findByActiveTrue();

    List<Tower> findByCity(String city);
}
