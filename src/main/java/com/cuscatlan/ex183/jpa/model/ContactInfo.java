package com.cuscatlan.ex183.jpa.model;

import java.io.Serializable;
import javax.persistence.Column;
import javax.persistence.Embeddable;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Pattern;

/**
 * Clase embebible (@Embeddable).
 * Clave en EX183: Demuestra mapeo de atributos compuestos sin crear una tabla separada.
 * Incluye Bean Validation (@NotNull, @Email, @Pattern).
 */
@Embeddable
public class ContactInfo implements Serializable {

    private static final long serialVersionUID = 1L;

    @NotNull(message = "El email no puede ser nulo")
    @Email(message = "Debe ser un email válido")
    @Column(name = "email", nullable = false)
    private String email;

    @Pattern(regexp = "^[0-9]{8,12}$", message = "El teléfono debe contener entre 8 y 12 dígitos")
    @Column(name = "phone_number")
    private String phone;

    @Column(name = "office_location")
    private String officeLocation;

    public ContactInfo() {
    }

    public ContactInfo(String email, String phone, String officeLocation) {
        this.email = email;
        this.phone = phone;
        this.officeLocation = officeLocation;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getOfficeLocation() {
        return officeLocation;
    }

    public void setOfficeLocation(String officeLocation) {
        this.officeLocation = officeLocation;
    }

    @Override
    public String toString() {
        return "ContactInfo{" +
                "email='" + email + '\'' +
                ", phone='" + phone + '\'' +
                ", officeLocation='" + officeLocation + '\'' +
                '}';
    }
}
