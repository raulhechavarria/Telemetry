package com.example.demo.controller;

import com.example.demo.dto.DeviceSummary;
import com.example.demo.model.TelemetryRecord;
import com.example.demo.service.TelemetryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/telemetry")
@CrossOrigin(origins = "*")
public class TelemetryController {

	private final TelemetryService service;

	public TelemetryController(TelemetryService service) {
		this.service = service;
	}

	@GetMapping
	public ResponseEntity<List<TelemetryRecord>> getAll() {
		return ResponseEntity.ok(service.getAllRecords());
	}

	@GetMapping("/summary")
	public ResponseEntity<List<DeviceSummary>> getSummary() {
		return ResponseEntity.ok(service.getDeviceSummaries());
	}
}