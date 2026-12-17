package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;

@Data
@XmlRootElement(name = "checkAvailabilityRequest", namespace = "http://sweetloop.com/staffing")
@XmlAccessorType(XmlAccessType.FIELD)
public class CheckAvailabilityRequest {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String date;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String startTime;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String endTime;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private String role;
}
