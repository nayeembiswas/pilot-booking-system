package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.dto.RouteDto;
import com.pilotbooking.dto.RouteRequest;
import com.pilotbooking.entity.Route;
import com.pilotbooking.repository.RouteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RouteService extends BaseService<Route, RouteDto> {

    @Autowired
    private RouteRepository routeRepository;

    @Override
    protected BaseRepository<Route> getRepository() {
        return routeRepository;
    }


    public RouteDto createRoute(RouteRequest request) {
        Route route = Route.builder()
                .origin(request.getOrigin())
                .destination(request.getDestination())
                .serviceFee(request.getServiceFee())
                .description(request.getDescription())
                .active(true)
                .build();
        route.setCreatedBy(currentUsername());
        route.setIsDeleted(false);
        return toDto(routeRepository.save(route));
    }

    public RouteDto updateRoute(Long id, RouteRequest request) {
        Route route = getRouteEntityOrThrow(id);
        route.setOrigin(request.getOrigin());
        route.setDestination(request.getDestination());
        route.setServiceFee(request.getServiceFee());
        route.setDescription(request.getDescription());
        route.setUpdatedBy(currentUsername());
        return toDto(routeRepository.save(route));
    }

    public RouteDto setActive(Long id, boolean active) {
        Route route = getRouteEntityOrThrow(id);
        route.setActive(active);
        route.setUpdatedBy(currentUsername());
        return toDto(routeRepository.save(route));
    }

    public List<RouteDto> getAllRoutes() {
        return routeRepository.findByIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<RouteDto> getActiveRoutes() {
        return routeRepository.findByActiveTrueAndIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    /** Used internally by BookingService — returns the entity, not the DTO. */
    public Route getRouteEntityOrThrow(Long id) {
        return routeRepository.findByIdAndIsDeleted(id, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Route not found with id: " + id));
    }
}
