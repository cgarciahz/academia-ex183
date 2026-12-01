package com.cuscatlan.ex183.jpa.model;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import javax.persistence.Column;
import javax.persistence.Embedded;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.NamedQueries;
import javax.persistence.NamedQuery;
import javax.persistence.Table;
import javax.validation.Valid;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.PastOrPresent;
import javax.validation.constraints.Size;

/**
 * Entidad Employee: Representa el lado dueño de la relación N:1 (@ManyToOne).
 * 
 * Puntos Críticos EX183:
 * 1. @JoinColumn(name = "department_id"): Especifica la clave foránea en la tabla employees.
 * 2. @Enumerated(EnumType.STRING): Obligatorio para evitar guardar el ordinal entero.
 * 3. @Embedded + @Valid: Mapea la clase ContactInfo y valida sus restricciones en cascada.
 * 4. LocalDate: Compatible con JPA 2.2 sin necesidad de @Temporal.
 * 5. @NamedQueries: Consultas JPQL precompiladas.
 */
@Entity
@Table(name = "employees")
@NamedQueries({
    @NamedQuery(
        name = "Employee.findAll",
        query = "SELECT e FROM Employee e ORDER BY e.id"
    ),
    @NamedQuery(
        name = "Employee.findByDepartmentName",
        query = "SELECT e FROM Employee e WHERE e.department.name = :deptName ORDER BY e.name"
    ),
    @NamedQuery(
        name = "Employee.findAllWithDepartment",
        query = "SELECT e FROM Employee e JOIN FETCH e.department ORDER BY e.name"
    ),
    @NamedQuery(
        name = "Employee.findBySalaryRange",
        query = "SELECT e FROM Employee e WHERE e.salary BETWEEN :minSalary AND :maxSalary ORDER BY e.salary DESC"
    )
})
public class Employee implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "El nombre del empleado es obligatorio")
    @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @NotNull(message = "El tipo de empleado es obligatorio")
    @Enumerated(EnumType.STRING)
    @Column(name = "employee_type", nullable = false, length = 20)
    private EmployeeType employeeType;

    @NotNull(message = "El salario es obligatorio")
    @DecimalMin(value = "0.01", message = "El salario debe ser mayor a cero")
    @Column(name = "salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal salary;

    @PastOrPresent(message = "La fecha de contratación no puede ser futura")
    @Column(name = "hire_date")
    private LocalDate hireDate;

    @Valid
    @Embedded
    private ContactInfo contactInfo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    public Employee() {
    }

    public Employee(String name, EmployeeType employeeType, BigDecimal salary, LocalDate hireDate, ContactInfo contactInfo) {
        this.name = name;
        this.employeeType = employeeType;
        this.salary = salary;
        this.hireDate = hireDate;
        this.contactInfo = contactInfo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public EmployeeType getEmployeeType() {
        return employeeType;
    }

    public void setEmployeeType(EmployeeType employeeType) {
        this.employeeType = employeeType;
    }

    public BigDecimal getSalary() {
        return salary;
    }

    public void setSalary(BigDecimal salary) {
        this.salary = salary;
    }

    public LocalDate getHireDate() {
        return hireDate;
    }

    public void setHireDate(LocalDate hireDate) {
        this.hireDate = hireDate;
    }

    public ContactInfo getContactInfo() {
        return contactInfo;
    }

    public void setContactInfo(ContactInfo contactInfo) {
        this.contactInfo = contactInfo;
    }

    public Department getDepartment() {
        return department;
    }

    public void setDepartment(Department department) {
        this.department = department;
    }

    @Override
    public String toString() {
        return "Employee{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", employeeType=" + employeeType +
                ", salary=" + salary +
                ", hireDate=" + hireDate +
                ", contactInfo=" + contactInfo +
                '}';
    }
}
