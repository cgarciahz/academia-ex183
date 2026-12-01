package com.cuscatlan.ex183.jpa.model;

/**
 * Enumeración para mapear en JPA con @Enumerated(EnumType.STRING).
 * Clave en EX183: Evitar el default (EnumType.ORDINAL) para no corromper datos si cambia el orden.
 */
public enum EmployeeType {
    FULL_TIME,
    PART_TIME,
    CONTRACTOR
}
