package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;

import java.util.List;

@Data
@XmlRootElement(name = "assignStaffResponse", namespace = "http://sweetloop.com/staffing")
@XmlAccessorType(XmlAccessType.FIELD)
public class AssignStaffResponse {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String orderRef;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private List<AssignedShift> assigned;
}
