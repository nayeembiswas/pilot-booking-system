package com.pilotbooking.service;

import com.pilotbooking.base.LoggedInUserDto;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.entity.User;
import com.pilotbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LoggedInUserDto loggedInUserDto;

    public User getCurrentUser() {
        String email = loggedInUserDto.getEmail();
        return userRepository.findByEmailAndIsDeleted(email, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Authenticated user not found"));
    }
}
