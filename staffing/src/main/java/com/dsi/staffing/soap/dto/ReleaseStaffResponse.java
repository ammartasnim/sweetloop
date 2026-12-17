package com.dsi.staffing.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlElement;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;

@Data
@XmlRootElement(name = "releaseStaffResponse", namespace = "http://sweetloop.com/staffing")
@XmlAccessorType(XmlAccessType.FIELD)
public class ReleaseStaffResponse {

    @XmlElement(namespace = "http://sweetloop.com/staffing") private String orderRef;
    @XmlElement(namespace = "http://sweetloop.com/staffing") private int releasedCount;
}
