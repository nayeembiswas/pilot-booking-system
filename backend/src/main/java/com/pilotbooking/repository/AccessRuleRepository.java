package com.pilotbooking.repository;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.entity.AccessRule;

import java.util.List;

public interface AccessRuleRepository extends BaseRepository<AccessRule> {
    List<AccessRule> findByActiveTrueAndIsDeletedOrderByPriorityDesc(boolean isDeleted);
}
