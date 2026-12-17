package com.dsi.staffing.soap.fault;

import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;

import javax.xml.namespace.QName;

//base class for faults
//holds both layers data so they stay seperate
public abstract class StaffingFault extends RuntimeException {

    public static final String NS = "http://sweetloop.com/staffing";

    private final String code;
    private final String operation;

    protected StaffingFault(String code, String operation, String message) {
        super(message);
        this.code = code;
        this.operation = operation;
    }

    public String getCode() {
        return code;
    }
    public String getOperation() {
        return operation;
    }

    //xsd elt for this operation's fault
    public String getFaultElementName() {
        return operation + "Fault";
    }
    public QName getFaultElementQName() {
        return new QName(NS, getFaultElementName());
    }

    public QName getSoapFaultCode() {
        return FaultCode.SENDER.value();
    }
}
