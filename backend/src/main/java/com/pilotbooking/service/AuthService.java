package com.pilotbooking.service;

import com.pilotbooking.config.JwtUtil;
import com.pilotbooking.dto.AuthResponse;
import com.pilotbooking.dto.LoginRequest;
import com.pilotbooking.dto.RegisterRequest;
import com.pilotbooking.enums.Role;
import com.pilotbooking.entity.User;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    /**
     * Public registration always creates an OWNER account.
     * Admin accounts are seeded via data.sql (see README for demo credentials).
     */
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailAndIsDeleted(request.getEmail(), false)) {
            throw new ServiceExceptionHolder.BadRequestException("An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.OWNER)
                .active(true)
                .build();
        user.setCreatedBy(request.getEmail());
        user.setIsDeleted(false);

        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        } catch (BadCredentialsException ex) {
            throw new BadCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmailAndIsDeleted(request.getEmail(), false)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }
}
