package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import lombok.Data;

//nested in assignStaffResponse
@Data
@XmlAccessorType(XmlAccessType.FIELD)
public class AssignedShift {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private Long shiftId;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String employeeName;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String role;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private Float salary;
}
