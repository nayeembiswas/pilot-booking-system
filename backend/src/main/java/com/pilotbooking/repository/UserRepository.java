package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.User;

import java.util.Optional;

public interface UserRepository extends BaseRepository<User> {
    Optional<User> findByEmailAndIsDeleted(String email, boolean isDeleted);
    boolean existsByEmailAndIsDeleted(String email, boolean isDeleted);
}
