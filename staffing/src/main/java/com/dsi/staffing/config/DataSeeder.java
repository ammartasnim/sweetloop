package com.dsi.staffing.config;

import com.dsi.staffing.model.Employee;
import com.dsi.staffing.repository.EmployeeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Fills the in-memory database with a few hired staff on every startup.
 * Without this, assignStaff would always fail with "not enough available staff".
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository employees;

    public DataSeeder(EmployeeRepository employees) {
        this.employees = employees;
    }

    @Override
    public void run(String... args) {
        if (employees.count() > 0) {
            return;
        }
        employees.save(new Employee("Lina", "Bakery", "lina@sweetloop.test", "SERVER", true, 80.0F));
        employees.save(new Employee("Mehdi", "Bakery", "mehdi@sweetloop.test", "SERVER", true, 80.0F));
        employees.save(new Employee("Yasmine", "Bakery", "yasmine@sweetloop.test", "SERVER", true, 80.0F));
        employees.save(new Employee("Omar", "Bakery", "omar@sweetloop.test", "SERVER", true, 80.0F));
        employees.save(new Employee("Lana", "Bakery", "lana@sweetloop.test", "SERVER", true, 80.0F));
        employees.save(new Employee("Sami", "Bakery", "sami@sweetloop.test", "DRIVER", true, 80.0F));
        employees.save(new Employee("Karim", "Bakery", "karim@sweetloop.test", "DRIVER", true, 80.0F));
        employees.save(new Employee("Tammem", "Bakery", "tammem@sweetloop.test", "DRIVER", true, 80.0F));
        employees.save(new Employee("Nadia", "Bakery", "nadia@sweetloop.test", "BARTENDER", true, 80.0F));
        employees.save(new Employee("Youssef", "Bakery", "youssef@sweetloop.test", "BARTENDER", true, 80.0F));
        employees.save(new Employee("Salma", "Bakery", "salma@sweetloop.test", "FLOOR_LEADER", true, 80.0F));
        employees.save(new Employee("Ahmed", "Bakery", "ahmed@sweetloop.test", "FLOOR_LEADER", true, 80.0F));

    }
}