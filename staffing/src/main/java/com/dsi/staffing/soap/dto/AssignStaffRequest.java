package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;

import java.util.List;

@Data
@XmlRootElement(name = "assignStaffRequest", namespace = "http://sweetloop.com/staffing")
@XmlAccessorType(XmlAccessType.FIELD)
public class AssignStaffRequest {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String orderRef;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String shiftDate;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String startTime;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String endTime;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private List<Requirement> requirements;
}
