package com.example.demo.service;

import com.example.demo.dto.DeviceSummary;
import com.example.demo.model.TelemetryRecord;
import com.example.demo.repository.TelemetryRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TelemetryService {

	private final TelemetryRepository repo;

	public TelemetryService(TelemetryRepository repo) {
		this.repo = repo;
	}

	public List<TelemetryRecord> getAllRecords() {
		return repo.findAllByOrderByTimestampAsc();
	}

	public List<DeviceSummary> getDeviceSummaries() {
		return repo.findDeviceSummariesRaw().stream()
				.map(row -> new DeviceSummary((String) row[0], (BigDecimal) row[1], (String) row[2])).toList();
	}
}