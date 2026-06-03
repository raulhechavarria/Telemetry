package com.example.demo.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.demo.model.TelemetryRecord;

import java.util.List;

@Repository
public interface TelemetryRepository extends JpaRepository<TelemetryRecord, Long> {

    List<TelemetryRecord> findAllByOrderByTimestampAsc();

    @Query(value = """
        SELECT
            t.device_id                            AS deviceId,
            ROUND(AVG(t.cpu_usage), 2)             AS avgCpuUsage,
            (
                SELECT status
                FROM   telemetry inner_t
                WHERE  inner_t.device_id = t.device_id
                ORDER  BY inner_t.timestamp DESC
                LIMIT  1
            )                                      AS latestStatus
        FROM   telemetry t
        GROUP  BY t.device_id
        ORDER  BY t.device_id
        """, nativeQuery = true)
    List<Object[]> findDeviceSummariesRaw();
}