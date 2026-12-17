package com.dsi.staffing.soap.fault;

import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;
import org.springframework.ws.soap.server.endpoint.annotation.SoapFault;


@SoapFault(faultCode = FaultCode.SENDER,
           faultStringOrReason = "Invalid staffing request")
public class InvalidRequestFault extends StaffingFault {
    public InvalidRequestFault(String operation, String message) {
        super("INVALID_REQUEST", operation, message);
    }
}
