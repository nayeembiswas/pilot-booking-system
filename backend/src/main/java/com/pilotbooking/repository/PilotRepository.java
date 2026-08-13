package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.Pilot;

import java.util.List;

public interface PilotRepository extends BaseRepository<Pilot> {
    List<Pilot> findByAvailableTrueAndIsDeleted(boolean isDeleted);
}
