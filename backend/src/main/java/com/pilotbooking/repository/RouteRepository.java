package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.Route;

import java.util.List;

public interface RouteRepository extends BaseRepository<Route> {
    List<Route> findByActiveTrueAndIsDeleted(boolean isDeleted);
}
