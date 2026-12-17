package com.dsi.staffing.repository;

import com.dsi.staffing.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    List<Employee> findByActiveTrue();

    List<Employee> findByActiveTrueAndRoleIgnoreCase(String role);

    boolean existsByEmailIgnoreCase(String email);
}
