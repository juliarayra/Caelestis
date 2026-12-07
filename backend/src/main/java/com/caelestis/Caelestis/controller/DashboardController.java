package com.caelestis.Caelestis.controller;

import com.caelestis.Caelestis.service.DashboardService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5174")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/indicadores")
    public Map<String, Object> buscarIndicadores(
            @RequestParam(defaultValue = "30dias") String periodo) {

        return dashboardService.buscarIndicadores(periodo);
    }
}