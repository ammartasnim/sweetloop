package com.dsi.staffing.service;

import com.dsi.staffing.model.Employee;
import com.dsi.staffing.model.Shift;
import com.dsi.staffing.model.ShiftStatus;
import com.dsi.staffing.repository.EmployeeRepository;
import com.dsi.staffing.repository.ShiftRepository;
import com.dsi.staffing.soap.dto.AssignStaffRequest;
import com.dsi.staffing.soap.dto.Requirement;
import com.dsi.staffing.soap.fault.InsufficientStaffFault;
import com.dsi.staffing.soap.fault.InvalidRequestFault;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;


@Service
@Transactional
public class StaffingService {

    private static final String OP_CHECK = "checkAvailability";
    private static final String OP_ASSIGN = "assignStaff";
    private static final String OP_RELEASE = "releaseStaff";

    private final EmployeeRepository employees;
    private final ShiftRepository shifts;

    public StaffingService(EmployeeRepository employees, ShiftRepository shifts) {
        this.employees = employees;
        this.shifts = shifts;
    }

    public int available(String date, String start, String end, String role) {
        LocalDate parsedDate = parseDate(date, OP_CHECK);
        LocalTime parsedStart = parseTime(start, OP_CHECK, "startTime");
        LocalTime parsedEnd = parseTime(end, OP_CHECK, "endTime");
        requireEndAfterStart(parsedStart, parsedEnd, OP_CHECK);
        requireText(role, "role", OP_CHECK);

        Set<Long> busy = new HashSet<>(shifts.findBusyEmployeeIds(
                parsedDate, parsedStart, parsedEnd, ShiftStatus.CANCELLED));
        return (int) employees.findByActiveTrueAndRoleIgnoreCase(role).stream()
                .filter(e -> !busy.contains(e.getId()))
                .count();
    }

    public List<Shift> assign(AssignStaffRequest req) {
        String orderRef = requireText(req.getOrderRef(), "orderRef", OP_ASSIGN);
        LocalDate date = parseDate(req.getShiftDate(), OP_ASSIGN);
        LocalTime start = parseTime(req.getStartTime(), OP_ASSIGN, "startTime");
        LocalTime end = parseTime(req.getEndTime(), OP_ASSIGN, "endTime");
        requireEndAfterStart(start, end, OP_ASSIGN);

        List<Requirement> requirements = req.getRequirements();
        if (requirements == null || requirements.isEmpty()) {
            throw new InvalidRequestFault(OP_ASSIGN,
                    "requirements must contain at least one role/count pair");
        }
        for (Requirement requirement : requirements) {
            requireText(requirement.getRole(), "role", OP_ASSIGN);
            if (requirement.getCount() <= 0) {
                throw new InvalidRequestFault(OP_ASSIGN,
                        "count must be greater than zero for role " + requirement.getRole());
            }
        }

        List<Shift> existing = shifts.findByOrderRef(orderRef).stream()
                .filter(s -> s.getStatus() == ShiftStatus.SCHEDULED)
                .toList();
        if (!existing.isEmpty()) {
            return existing;
        }

        Set<Long> taken = new HashSet<>(shifts.findBusyEmployeeIds(
                date, start, end, ShiftStatus.CANCELLED));
        List<Shift> created = new ArrayList<>();

        for (Requirement requirement : requirements) {
            List<Employee> candidates =
                    employees.findByActiveTrueAndRoleIgnoreCase(requirement.getRole()).stream()
                            .filter(e -> !taken.contains(e.getId()))
                            .limit(requirement.getCount())
                            .toList();

            if (candidates.size() < requirement.getCount()) {
                throw new InsufficientStaffFault(OP_ASSIGN,
                        "Not enough " + requirement.getRole() + " available: requested "
                                + requirement.getCount() + ", found " + candidates.size());
            }

            for (Employee employee : candidates) {
                created.add(new Shift(employee, date, start, end, orderRef));
                taken.add(employee.getId());
            }
        }

        return shifts.saveAll(created);
    }

    public int release(String orderRef) {
        String reference = requireText(orderRef, "orderRef", OP_RELEASE);

        List<Shift> found = shifts.findByOrderRef(reference);
        int released = 0;
        for (Shift shift : found) {
            if (shift.getStatus() == ShiftStatus.SCHEDULED) {
                shift.setStatus(ShiftStatus.CANCELLED);
                released++;
            }
        }
        shifts.saveAll(found);
        return released;
    }

    //validation stuffs
    private LocalDate parseDate(String value, String operation) {
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException | NullPointerException ex) {
            throw new InvalidRequestFault(operation,
                    "Invalid date '" + value + "': expected YYYY-MM-DD");
        }
    }

    private LocalTime parseTime(String value, String operation, String fieldName) {
        try {
            return LocalTime.parse(value);
        } catch (DateTimeParseException | NullPointerException ex) {
            throw new InvalidRequestFault(operation,
                    "Invalid " + fieldName + " '" + value + "': expected HH:MM");
        }
    }

    private void requireEndAfterStart(LocalTime start, LocalTime end, String operation) {
        if (!end.isAfter(start)) {
            throw new InvalidRequestFault(operation,
                    "endTime must be after startTime (" + start + " -> " + end + ")");
        }
    }

    private String requireText(String value, String fieldName, String operation) {
        if (value == null || value.isBlank()) {
            throw new InvalidRequestFault(operation, fieldName + " must not be blank");
        }
        return value.trim();
    }
}
