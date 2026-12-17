package com.dsi.staffing.web;

import com.dsi.staffing.model.Shift;
import com.dsi.staffing.model.ShiftStatus;
import com.dsi.staffing.repository.EmployeeRepository;
import com.dsi.staffing.repository.ShiftRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Optional demo helper, NOT part of the SOAP contract. The ESB uses only SOAP.
 * This makes compensation easy to prove: after a failed order, hit this URL
 * and confirm that no SCHEDULED shifts are left behind.
 */
@RestController
@RequestMapping("/admin")
public class StaffingAdminController {

    private final ShiftRepository shifts;
    private final EmployeeRepository employees;

    public StaffingAdminController(ShiftRepository shifts, EmployeeRepository employees) {
        this.shifts = shifts;
        this.employees = employees;
    }

    @GetMapping("/state")
    @Transactional(readOnly = true)
    public Map<String, Object> state() {
        List<Map<String, Object>> booked = shifts.findAll().stream()
                .filter(s -> s.getStatus() == ShiftStatus.SCHEDULED)
                .map(this::describe)
                .toList();

        return Map.of(
                "activeShifts", booked.size(),
                "activeEmployees", employees.findByActiveTrue().size(),
                "shifts", booked);
    }

    private Map<String, Object> describe(Shift shift) {
        return Map.of(
                "shiftId", shift.getId(),
                "employee", shift.getEmployee().getFirstName(),
                "role", shift.getEmployee().getRole(),
                "orderRef", shift.getOrderRef() == null ? "" : shift.getOrderRef(),
                "date", shift.getShiftDate().toString(),
                "start", shift.getStartTime().toString(),
                "end", shift.getEndTime().toString());
    }
}
