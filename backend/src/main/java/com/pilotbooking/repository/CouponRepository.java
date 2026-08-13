package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.Coupon;

import java.util.List;
import java.util.Optional;

public interface CouponRepository extends BaseRepository<Coupon> {
    Optional<Coupon> findByCodeAndIsDeleted(String code, boolean isDeleted);
    List<Coupon> findByOwnerIdAndIsDeleted(Long ownerId, boolean isDeleted);
    boolean existsByCodeAndIsDeleted(String code, boolean isDeleted);
}
