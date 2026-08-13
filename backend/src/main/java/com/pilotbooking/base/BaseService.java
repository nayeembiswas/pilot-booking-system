package com.pilotbooking.base;

import com.pilotbooking.base.exception.ServiceExceptionHolder;
import org.modelmapper.ModelMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;

import java.lang.reflect.ParameterizedType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Common CRUD behaviour shared by every entity service: soft-delete aware
 * create/update/find/delete, plus automatic createdBy/updatedBy stamping
 * from the current logged-in user. Concrete services extend this and only
 * need to supply their repository and entity&lt;-&gt;dto mapping.
 */
public abstract class BaseService<E extends BaseEntity, D extends BaseDto> {

    @Autowired
    protected LoggedInUserDto loggedInUserDto;

    @Autowired
    protected ModelMapper modelMapper;

    protected abstract BaseRepository<E> getRepository();


    private Class<E> getEntityClass() {
        return (Class<E>) (((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]);
    }

    protected E toEntity(D dto){
        E e = null;
        try {
            e = getEntityClass().newInstance();
        } catch (InstantiationException | IllegalAccessException ex) {
            ex.printStackTrace();
        }
        BeanUtils.copyProperties(dto, e);
        return e;
    };

    protected D toDto(E entity){
        return modelMapper.map(entity, getDtoClass());
    };

    private Class<D> getDtoClass() {
        return (Class<D>) (((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[1]);
    }

    /** Apply changes from an update DTO onto an already-persisted entity. */
    protected void updateEntityFromDto(D dto, E entity) {
        // Default no-op; concrete services override when a generic update is needed.
    }

    public D create(D dto) {
        E entity = toEntity(dto);
        entity.setCreatedBy(currentUsername());
        entity.setIsDeleted(false);
        E saved = getRepository().save(entity);
        return toDto(saved);
    }


    public D findById(Long id) {
        return toDto(getEntityOrThrow(id));
    }

    public E getEntityOrThrow(Long id) {
        return getRepository().findByIdAndIsDeleted(id, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException(
                        "Resource not found with id: " + id));
    }

    public List<D> findAll() {
        return getRepository().findByIsDeleted(false).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public void delete(Long id) {
        E entity = getEntityOrThrow(id);
        entity.setIsDeleted(true);
        entity.setDeletedAt(LocalDateTime.now());
        entity.setUpdatedBy(currentUsername());
        getRepository().save(entity);
    }

    protected String currentUsername() {
        if (loggedInUserDto != null && loggedInUserDto.getEmail() != null) {
            return loggedInUserDto.getEmail();
        }
        return "system";
    }
}
