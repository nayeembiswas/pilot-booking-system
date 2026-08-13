package com.pilotbooking.base;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.lang.reflect.ParameterizedType;
import java.util.List;

/**
 * Resolves the correct BaseRepository implementation for a given entity
 * class at runtime. Useful for any generic/base-level code (e.g. a future
 * generic admin CRUD endpoint) that needs to operate on an arbitrary
 * entity type without a compile-time reference to its repository.
 */
@Component
@SuppressWarnings("rawtypes")
public class RepositoryFactoryComponent {

    @Autowired
    private List<BaseRepository> serviceRepositories;

    @SuppressWarnings("unchecked")
    public <E extends BaseEntity> BaseRepository<E> getRepository(Class<E> entityClass) {
        return (BaseRepository<E>) serviceRepositories.stream()
                .filter(sr -> isMatchingType(sr, entityClass))
                .findFirst()
                .orElse(null);
    }

    private boolean isMatchingType(BaseRepository repository, Class clazz) {
        return ((ParameterizedType) ((Class) repository.getClass()
                .getGenericInterfaces()[0])
                .getGenericInterfaces()[0])
                .getActualTypeArguments()[0]
                .getTypeName().equals(clazz.getTypeName());
    }
}
