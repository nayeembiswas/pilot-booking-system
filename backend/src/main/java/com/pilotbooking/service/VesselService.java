package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.dto.RejectRequest;
import com.pilotbooking.dto.VesselDto;
import com.pilotbooking.dto.VesselRequest;
import com.pilotbooking.entity.User;
import com.pilotbooking.entity.Vessel;
import com.pilotbooking.enums.VesselStatus;
import com.pilotbooking.repository.UserRepository;
import com.pilotbooking.repository.VesselRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VesselService extends BaseService<Vessel, VesselDto> {

    @Autowired
    private VesselRepository vesselRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CurrentUserService currentUserService;

    @Override
    protected BaseRepository<Vessel> getRepository() {
        return vesselRepository;
    }

    public VesselDto addVessel(VesselRequest request) {
        User owner = currentUserService.getCurrentUser();

        Vessel vessel = Vessel.builder()
                .owner(owner)
                .name(request.getName())
                .registrationNumber(request.getRegistrationNumber())
                .type(request.getType())
                .description(request.getDescription())
                .status(VesselStatus.PENDING)
                .build();
        vessel.setCreatedBy(owner.getEmail());
        vessel.setIsDeleted(false);

        return toDto(vesselRepository.save(vessel));
    }

    public List<VesselDto> getMyVessels() {
        User owner = currentUserService.getCurrentUser();
        return vesselRepository.findByOwnerIdAndIsDeleted(owner.getId(), false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public List<VesselDto> getMyApprovedVessels() {
        User owner = currentUserService.getCurrentUser();
        return vesselRepository.findByOwnerIdAndStatusAndIsDeleted(owner.getId(), VesselStatus.APPROVED, false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public List<VesselDto> getPendingVessels() {
        return vesselRepository.findByStatusAndIsDeleted(VesselStatus.PENDING, false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public VesselDto approve(Long vesselId) {
        Vessel vessel = getVesselEntityOrThrow(vesselId);
        vessel.setStatus(VesselStatus.APPROVED);
        vessel.setRejectionReason(null);
        vessel.setUpdatedBy(currentUsername());
        return toDto(vesselRepository.save(vessel));
    }

    public VesselDto reject(Long vesselId, RejectRequest request) {
        Vessel vessel = getVesselEntityOrThrow(vesselId);
        vessel.setStatus(VesselStatus.REJECTED);
        vessel.setRejectionReason(request.getReason());
        vessel.setUpdatedBy(currentUsername());
        return toDto(vesselRepository.save(vessel));
    }

    /** Used internally by BookingService — returns the entity, not the DTO. */
    public Vessel getVesselOwnedByCurrentUser(Long vesselId) {
        User owner = currentUserService.getCurrentUser();
        Vessel vessel = getVesselEntityOrThrow(vesselId);
        if (!vessel.getOwner().getId().equals(owner.getId())) {
            throw new ServiceExceptionHolder.ForbiddenException("You do not own this vessel/vehicle");
        }
        return vessel;
    }

    private Vessel getVesselEntityOrThrow(Long id) {
        return vesselRepository.findByIdAndIsDeleted(id, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Vessel/vehicle not found with id: " + id));
    }
}
