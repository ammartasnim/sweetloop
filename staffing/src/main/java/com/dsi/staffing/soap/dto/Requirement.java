package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import lombok.Data;

//nested in assignStaffRequest
@Data
@XmlAccessorType(XmlAccessType.FIELD)
public class Requirement {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String role;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private int count;
}
