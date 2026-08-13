package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.Vessel;
import com.pilotbooking.enums.VesselStatus;

import java.util.List;

public interface VesselRepository extends BaseRepository<Vessel> {
    List<Vessel> findByOwnerIdAndIsDeleted(Long ownerId, boolean isDeleted);
    List<Vessel> findByStatusAndIsDeleted(VesselStatus status, boolean isDeleted);
    List<Vessel> findByOwnerIdAndStatusAndIsDeleted(Long ownerId, VesselStatus status, boolean isDeleted);
}
