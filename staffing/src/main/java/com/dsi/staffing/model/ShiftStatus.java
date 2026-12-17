package com.dsi.staffing.model;

/** The three states a shift can be in. Only SCHEDULED shifts occupy a person's time. */
public enum ShiftStatus {
    SCHEDULED,
    CANCELLED,
    COMPLETED
}
