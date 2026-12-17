package com.dsi.staffing.repository;

import com.dsi.staffing.model.Shift;
import com.dsi.staffing.model.ShiftStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ShiftRepository extends JpaRepository<Shift, Long> {
    @EntityGraph(attributePaths = "employee")
    List<Shift> findByOrderRef(String orderRef);

    //ids of employees already booked for a slot (overlap = start1 < end2 AND end1 > start2)
    @Query("SELECT DISTINCT s.employee.id FROM Shift s "
            + "WHERE s.shiftDate = :date AND s.status <> :cancelled "
            + "AND s.startTime < :slotEnd AND s.endTime > :slotStart")
    List<Long> findBusyEmployeeIds(@Param("date") LocalDate date,
                                   @Param("slotStart") LocalTime slotStart,
                                   @Param("slotEnd") LocalTime slotEnd,
                                   @Param("cancelled") ShiftStatus cancelled);
}
