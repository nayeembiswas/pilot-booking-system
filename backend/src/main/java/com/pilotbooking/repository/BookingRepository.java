package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.Booking;

import java.util.List;

public interface BookingRepository extends BaseRepository<Booking> {
    List<Booking> findByOwnerIdAndIsDeleted(Long ownerId, boolean isDeleted);
}
