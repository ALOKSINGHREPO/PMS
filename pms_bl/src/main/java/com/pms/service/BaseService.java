package com.pms.service;

import com.pms.interceptor.TenantInterceptor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public abstract class BaseService<T, ID, R extends JpaRepository<T, ID>> {

    protected abstract R getRepository();

    protected TenantInterceptor.TenantContext getTenantContext() {
        TenantInterceptor.TenantContext context = TenantInterceptor.getTenantContext();
        if (context == null) {
            throw new RuntimeException("Tenant context not found");
        }
        return context;
    }

    protected Long getCurrentTenantId() {
        return getTenantContext().getTenantId();
    }

    protected Long getCurrentBranchId() {
        return getTenantContext().getBranchId();
    }

    // Base CRUD operations with tenant filtering
    public List<T> findAll() {
        // Override in specific services to add tenant filtering
        return getRepository().findAll();
    }

    public Optional<T> findById(ID id) {
        // Override in specific services to add tenant filtering
        return getRepository().findById(id);
    }

    public T save(T entity) {
        // Override in specific services to set tenant context
        return getRepository().save(entity);
    }

    public void deleteById(ID id) {
        // Override in specific services to add tenant filtering
        getRepository().deleteById(id);
    }
}
