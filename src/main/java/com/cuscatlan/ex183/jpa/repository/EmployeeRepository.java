package com.cuscatlan.ex183.jpa.repository;

import com.cuscatlan.ex183.jpa.model.Department;
import com.cuscatlan.ex183.jpa.model.Employee;
import java.math.BigDecimal;
import java.util.List;
import java.util.logging.Logger;
import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;
import javax.persistence.EntityManager;
import javax.persistence.TypedQuery;
import javax.transaction.Transactional;

/**
 * Repositorio de acceso a datos que cubre los objetivos clave de JPA Query y CDI en EX183:
 * 1. Uso de @Inject Logger logger (CDI Producer).
 * 2. Uso de @Inject EntityManager em (CDI Producer) con @Transactional.
 * 3. Ejecución de NamedQueries con parámetros.
 * 4. Paginación con setFirstResult() y setMaxResults().
 * 5. JOIN FETCH para evitar N+1 y LazyInitializationException.
 * 6. Consultas agregadas (COUNT, AVG).
 */
@ApplicationScoped
public class EmployeeRepository {

    @Inject
    private Logger logger;

    @Inject
    private EntityManager em;

    @Transactional
    public void saveDepartment(Department department) {
        logger.info("Guardando departamento: " + department.getName());
        em.persist(department);
    }

    @Transactional
    public void saveEmployee(Employee employee) {
        logger.info("Guardando empleado: " + employee.getName());
        em.persist(employee);
    }

    public Employee findById(Long id) {
        logger.info("Buscando empleado con id: " + id);
        return em.find(Employee.class, id);
    }

    public List<Employee> findAll() {
        logger.info("Ejecutando NamedQuery: Employee.findAll");
        return em.createNamedQuery("Employee.findAll", Employee.class)
                 .getResultList();
    }

    public List<Employee> findByDepartmentName(String deptName) {
        logger.info("Ejecutando NamedQuery: Employee.findByDepartmentName con param: " + deptName);
        return em.createNamedQuery("Employee.findByDepartmentName", Employee.class)
                 .setParameter("deptName", deptName)
                 .getResultList();
    }

    /**
     * Clave JPA Query en EX183:
     * JOIN FETCH carga las entidades relacionadas en una sola sentencia SQL,
     * permitiendo acceder a employee.getDepartment() fuera de la transacción sin LazyInitializationException.
     */
    public List<Employee> findAllWithDepartmentFetch() {
        logger.info("Ejecutando JOIN FETCH para cargar empleados y sus departamentos");
        return em.createNamedQuery("Employee.findAllWithDepartment", Employee.class)
                 .getResultList();
    }

    /**
     * Clave JPA Query en EX183: Paginación
     * @param page Número de página (1-based)
     * @param pageSize Cantidad de registros por página
     */
    public List<Employee> findPaged(int page, int pageSize) {
        int firstResult = (page - 1) * pageSize;
        logger.info(String.format("Consulta paginada: page=%d, size=%d, offset=%d", page, pageSize, firstResult));

        TypedQuery<Employee> query = em.createQuery(
            "SELECT e FROM Employee e ORDER BY e.id ASC",
            Employee.class
        );
        query.setFirstResult(firstResult);
        query.setMaxResults(pageSize);

        return query.getResultList();
    }

    public List<Employee> findBySalaryRange(BigDecimal min, BigDecimal max) {
        logger.info(String.format("Buscando por rango salarial: %s - %s", min, max));
        return em.createNamedQuery("Employee.findBySalaryRange", Employee.class)
                 .setParameter("minSalary", min)
                 .setParameter("maxSalary", max)
                 .getResultList();
    }

    public Long countTotalEmployees() {
        logger.info("Calculando total de empleados con COUNT");
        return em.createQuery("SELECT COUNT(e) FROM Employee e", Long.class)
                 .getSingleResult();
    }

    @Transactional
    public void deleteEmployee(Long id) {
        Employee emp = em.find(Employee.class, id);
        if (emp != null) {
            logger.info("Eliminando empleado: " + emp.getName());
            em.remove(emp);
        }
    }
}
