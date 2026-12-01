package com.cuscatlan.ex183.rest;

import com.cuscatlan.ex183.jpa.model.ContactInfo;
import com.cuscatlan.ex183.jpa.model.Department;
import com.cuscatlan.ex183.jpa.model.Employee;
import com.cuscatlan.ex183.jpa.model.EmployeeType;
import com.cuscatlan.ex183.jpa.repository.EmployeeRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;
import javax.enterprise.context.RequestScoped;
import javax.inject.Inject;
import javax.ws.rs.DefaultValue;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * Endpoint para probar mapeo JPA y consultas JPQL (los temas con menor puntaje en el examen).
 */
@Path("/jpa")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
public class TestJpaEndpoint {

    @Inject
    private Logger logger;

    @Inject
    private EmployeeRepository repository;

    /**
     * Llena la base de datos con datos de prueba demostrando:
     * - Relación bidireccional @ManyToOne / @OneToMany
     * - Atributo @Embedded ContactInfo
     * - @Enumerated(EnumType.STRING)
     * - Validaciones Bean Validation
     */
    @POST
    @Path("/seed")
    public Response seedData() {
        logger.info("Iniciando carga de datos de prueba JPA...");

        Department itDept = new Department("Ingeniería de Software");
        repository.saveDepartment(itDept);

        Employee emp1 = new Employee(
            "Vicente Garcia",
            EmployeeType.FULL_TIME,
            new BigDecimal("3500.00"),
            LocalDate.of(2023, 1, 15),
            new ContactInfo("vicente@cuscatlan.com", "78901234", "Edificio Central - Piso 3")
        );
        itDept.addEmployee(emp1);
        repository.saveEmployee(emp1);

        Employee emp2 = new Employee(
            "Ana Martinez",
            EmployeeType.CONTRACTOR,
            new BigDecimal("2800.00"),
            LocalDate.of(2023, 6, 1),
            new ContactInfo("ana.martinez@cuscatlan.com", "70112233", "Edificio Central - Piso 2")
        );
        itDept.addEmployee(emp2);
        repository.saveEmployee(emp2);

        Employee emp3 = new Employee(
            "Carlos Lopez",
            EmployeeType.FULL_TIME,
            new BigDecimal("4200.00"),
            LocalDate.of(2022, 10, 10),
            new ContactInfo("carlos.lopez@cuscatlan.com", "75443322", "Oficina Remota")
        );
        itDept.addEmployee(emp3);
        repository.saveEmployee(emp3);

        Map<String, Object> result = new HashMap<>();
        result.put("status", "SUCCESS");
        result.put("message", "Datos cargados exitosamente: 1 Departamento y 3 Empleados");
        result.put("department", itDept.getName());

        return Response.ok(result).build();
    }

    /**
     * Prueba JPA Query con JOIN FETCH.
     */
    @GET
    @Path("/employees")
    public Response getAllEmployees() {
        List<Employee> list = repository.findAllWithDepartmentFetch();
        return Response.ok(convertToDtoList(list)).build();
    }

    /**
     * Prueba JPA Query con Paginación (setFirstResult / setMaxResults).
     */
    @GET
    @Path("/employees/paged")
    public Response getPagedEmployees(
            @QueryParam("page") @DefaultValue("1") int page,
            @QueryParam("size") @DefaultValue("2") int size) {
        
        List<Employee> list = repository.findPaged(page, size);
        Long total = repository.countTotalEmployees();

        Map<String, Object> response = new HashMap<>();
        response.put("page", page);
        response.put("size", size);
        response.put("totalRecords", total);
        response.put("data", convertToDtoList(list));

        return Response.ok(response).build();
    }

    /**
     * Prueba JPA Query con NamedQuery y parámetros.
     */
    @GET
    @Path("/department/{name}")
    public Response getByDepartment(@PathParam("name") String name) {
        List<Employee> list = repository.findByDepartmentName(name);
        return Response.ok(convertToDtoList(list)).build();
    }

    /**
     * Prueba JPA Query con rango salarial.
     */
    @GET
    @Path("/salary-range")
    public Response getBySalaryRange(
            @QueryParam("min") @DefaultValue("2000") BigDecimal min,
            @QueryParam("max") @DefaultValue("4000") BigDecimal max) {
        
        List<Employee> list = repository.findBySalaryRange(min, max);
        return Response.ok(convertToDtoList(list)).build();
    }

    private List<Map<String, Object>> convertToDtoList(List<Employee> employees) {
        List<Map<String, Object>> dtos = new ArrayList<>();
        for (Employee e : employees) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", e.getId());
            map.put("name", e.getName());
            map.put("employeeType", e.getEmployeeType() != null ? e.getEmployeeType().name() : null);
            map.put("salary", e.getSalary());
            map.put("hireDate", e.getHireDate() != null ? e.getHireDate().toString() : null);
            if (e.getContactInfo() != null) {
                map.put("email", e.getContactInfo().getEmail());
                map.put("phone", e.getContactInfo().getPhone());
                map.put("officeLocation", e.getContactInfo().getOfficeLocation());
            }
            if (e.getDepartment() != null) {
                map.put("departmentId", e.getDepartment().getId());
                map.put("departmentName", e.getDepartment().getName());
            }
            dtos.add(map);
        }
        return dtos;
    }
}
