package com.dsi.staffing.soap;

import com.dsi.staffing.service.StaffingService;
import com.dsi.staffing.soap.dto.*;
import org.springframework.ws.server.endpoint.annotation.*;

@Endpoint
public class StaffingEndpoint {
    private static final String NS = "http://sweetloop.com/staffing";
    private final StaffingService service;

    public StaffingEndpoint(StaffingService service) {
        this.service = service;
    }

    @PayloadRoot(namespace = NS, localPart = "checkAvailabilityRequest")
    @ResponsePayload
    public CheckAvailabilityResponse check(@RequestPayload CheckAvailabilityRequest req) {
        CheckAvailabilityResponse res = new CheckAvailabilityResponse();
        res.setRole(req.getRole());
        res.setAvailableCount(service.available(
                req.getDate(), req.getStartTime(), req.getEndTime(), req.getRole()));
        return res;
    }

    @PayloadRoot(namespace = NS, localPart = "assignStaffRequest")
    @ResponsePayload
    public AssignStaffResponse assign(@RequestPayload AssignStaffRequest req) {
        AssignStaffResponse res = new AssignStaffResponse();
        res.setOrderRef(req.getOrderRef());
        res.setAssigned(service.assign(req).stream().map(s -> {
            AssignedShift a = new AssignedShift();
            a.setShiftId(s.getId());
            a.setEmployeeName(s.getEmployee().getFirstName());
            a.setRole(s.getEmployee().getRole());
            return a;
        }).toList());
        return res;
    }

    @PayloadRoot(namespace = NS, localPart = "releaseStaffRequest")
    @ResponsePayload
    public ReleaseStaffResponse release(@RequestPayload ReleaseStaffRequest req) {
        ReleaseStaffResponse res = new ReleaseStaffResponse();
        res.setOrderRef(req.getOrderRef());
        res.setReleasedCount(service.release(req.getOrderRef()));
        return res;
    }
}
