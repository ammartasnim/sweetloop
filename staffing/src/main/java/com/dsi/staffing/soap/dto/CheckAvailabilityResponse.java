package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;

@Data
@XmlRootElement(name = "checkAvailabilityResponse", namespace = "http://sweetloop.com/staffing")
@XmlAccessorType(XmlAccessType.FIELD)
public class CheckAvailabilityResponse {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String role;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private int availableCount;
}
