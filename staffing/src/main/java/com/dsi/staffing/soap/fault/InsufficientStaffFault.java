package com.dsi.staffing.soap.fault;

import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;
import org.springframework.ws.soap.server.endpoint.annotation.SoapFault;


@SoapFault(faultCode = FaultCode.SENDER,
           faultStringOrReason = "Not enough staff available")
public class InsufficientStaffFault extends StaffingFault {

    public InsufficientStaffFault(String operation, String message) {
        super("INSUFFICIENT_STAFF", operation, message);
    }
}
