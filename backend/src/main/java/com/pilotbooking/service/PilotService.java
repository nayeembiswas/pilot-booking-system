package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.dto.PilotDto;
import com.pilotbooking.dto.PilotRequest;
import com.pilotbooking.entity.Pilot;
import com.pilotbooking.repository.PilotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PilotService extends BaseService<Pilot, PilotDto> {

    @Autowired
    private PilotRepository pilotRepository;

    @Override
    protected BaseRepository<Pilot> getRepository() {
        return pilotRepository;
    }



    public PilotDto addPilot(PilotRequest request) {
        Pilot pilot = Pilot.builder()
                .fullName(request.getFullName())
                .licenseNumber(request.getLicenseNumber())
                .phone(request.getPhone())
                .email(request.getEmail())
                .available(true)
                .build();
        pilot.setCreatedBy(currentUsername());
        pilot.setIsDeleted(false);
        return toDto(pilotRepository.save(pilot));
    }

    public PilotDto setAvailability(Long id, boolean available) {
        Pilot pilot = getPilotEntityOrThrow(id);
        pilot.setAvailable(available);
        pilot.setUpdatedBy(currentUsername());
        return toDto(pilotRepository.save(pilot));
    }

    public List<PilotDto> getAllPilots() {
        return pilotRepository.findByIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<PilotDto> getAvailablePilots() {
        return pilotRepository.findByAvailableTrueAndIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    /** Used internally by BookingService — returns the entity, not the DTO. */
    public Pilot getPilotEntityOrThrow(Long id) {
        return pilotRepository.findByIdAndIsDeleted(id, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Pilot/service provider not found with id: " + id));
    }
}
