/**
 * Banco educativo práctico de Aventura EX183 (Java EE 8 / JBoss EAP 7.2)
 * Orientado 100% a las anotaciones y patrones reales del examen:
 * 70 preguntas prácticas (10 por tema), 56 parejas mágicas y 24 retos de Arma el Código.
 */
window.EX183_DATA = {
    baselineScore: 0,
    passingScore: 210,
    maxScore: 300,

    domains: [
        { id: "bean-validation", name: "Bean Validation", icon: "✅", initialExamScore: 0, weight: 14, color: "#2EC4B6", tip: "Domina @Size, @DecimalMin/@DecimalMax, @Digits + @Column(precision, scale), @NotNull, @Pattern y @Past(message=...)." },
        { id: "jpa-mapping", name: "JPA Mapping", icon: "🏝️", initialExamScore: 0, weight: 15, color: "#E63946", tip: "Domina @JoinColumn vs mappedBy en relaciones bidireccionales, FetchType.LAZY vs EAGER y @NamedQueries." },
        { id: "jpa-query", name: "JPA Query", icon: "🔎", initialExamScore: 0, weight: 15, color: "#FB8500", tip: "Domina JOIN / JOIN FETCH para unir dos tablas y llenar una List desde un objeto o proyección JPQL." },
        { id: "messaging", name: "Messaging (MDB & JMS)", icon: "📬", initialExamScore: 0, weight: 14, color: "#3A86FF", tip: "Crea MDBs con @MessageDriven + @ActivationConfigProperty + implements MessageListener, y envía con @Inject JMSContext." },
        { id: "rest", name: "REST Services (JAX-RS)", icon: "🌐", initialExamScore: 0, weight: 15, color: "#10B981", tip: "Domina @ApplicationPath extends Application, @GET/@POST/@PUT/@DELETE, @PathParam/@QueryParam/Body y XML (@XmlRootElement)." },
        { id: "security", name: "Security (Java EE)", icon: "🛡️", initialExamScore: 0, weight: 13, color: "#0EA5E9", tip: "Usa @DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"}), @RolesAllowed({\"ADMIN\"}), @PermitAll y @DenyAll." },
        { id: "cdi", name: "CDI & EJB (@Inject / @Stateless)", icon: "🪄", initialExamScore: 0, weight: 14, color: "#8338EC", tip: "Usa @Stateless para servicios EJB transaccionales e inyéctalos con @Inject (junto con @Produces y beans.xml)." }
    ],

    // =====================================================
    // JUEGO 1: 56 PAREJAS MÁGICAS (8 por cada uno de los 7 temas)
    // =====================================================
    memoryPairs: [
        // 1. Bean Validation (8)
        { domain: "bean-validation", code: "@Size(min = 0, max = 120)", meaning: "Valida que el texto o colección tenga entre 0 y 120 elementos/caracteres" },
        { domain: "bean-validation", code: "@DecimalMin(\"-999.99\")", meaning: "Exige que un BigDecimal o número sea mayor o igual a -999.99" },
        { domain: "bean-validation", code: "@DecimalMax(\"999.99\")", meaning: "Exige que un BigDecimal o número sea menor o igual a 999.99" },
        { domain: "bean-validation", code: "@Digits(integer = 5, fraction = 2)", meaning: "Permite hasta 5 dígitos enteros y 2 decimales en un campo numérico" },
        { domain: "bean-validation", code: "@Column(precision = 5, scale = 2)", meaning: "Define en la tabla SQL 5 dígitos totales con 2 decimales (DECIMAL(5,2))" },
        { domain: "bean-validation", code: "@NotNull", meaning: "Prohíbe que el campo sea null (obligatorio en cualquier tipo)" },
        { domain: "bean-validation", code: "@Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")", meaning: "Exige que el texto cumpla un formato exacto como 123-4567" },
        { domain: "bean-validation", code: "@Past(message = \"Solo fechas pasadas\")", meaning: "Acepta solo fechas anteriores a hoy y muestra un mensaje personalizado" },

        // 2. JPA Mapping (8)
        { domain: "jpa-mapping", code: "@ManyToOne + @JoinColumn", meaning: "Lado DUEÑO de la relación bidireccional: guarda la llave foránea (FK)" },
        { domain: "jpa-mapping", code: "@OneToMany(mappedBy = \"...\")", meaning: "Lado INVERSO bidireccional: apunta al atributo del dueño sin crear tabla extra" },
        { domain: "jpa-mapping", code: "FetchType.LAZY", meaning: "Carga perezosa: trae la relación solo cuando se accede a ella (default en *ToMany)" },
        { domain: "jpa-mapping", code: "FetchType.EAGER", meaning: "Carga inmediata: trae la relación junto con la entidad (default en *ToOne)" },
        { domain: "jpa-mapping", code: "@NamedQueries({ @NamedQuery(...) })", meaning: "Agrupa varias consultas JPQL nombradas sobre una misma @Entity" },
        { domain: "jpa-mapping", code: "@JoinTable(name = \"...\")", meaning: "Define la tabla intermedia y columnas FK en una relación @ManyToMany" },
        { domain: "jpa-mapping", code: "@Embeddable + @Embedded", meaning: "Incrusta los campos de una clase auxiliar dentro de la tabla de la entidad" },
        { domain: "jpa-mapping", code: "@Enumerated(EnumType.STRING)", meaning: "Guarda el nombre del Enum en texto y no como número ordinal" },

        // 3. JPA Query (8)
        { domain: "jpa-query", code: "SELECT e FROM Emp e JOIN e.dept d", meaning: "Unifica dos entidades relacionadas en JPQL usando INNER JOIN" },
        { domain: "jpa-query", code: "JOIN FETCH e.department", meaning: "Une dos tablas y carga la relación LAZY en 1 sola consulta" },
        { domain: "jpa-query", code: "LEFT JOIN e.department d", meaning: "Trae todos los empleados aunque no tengan departamento asignado" },
        { domain: "jpa-query", code: "SELECT d.employees FROM Dept d", meaning: "Llena una lista a partir de la colección de un objeto entidad en JPQL" },
        { domain: "jpa-query", code: "SELECT new DTO(e.name, d.name)", meaning: "Llena una lista de objetos DTO combinando columnas de dos tablas" },
        { domain: "jpa-query", code: "em.createNamedQuery(name, Cls.class)", meaning: "Ejecuta una @NamedQuery devolviendo un TypedQuery con tipo seguro" },
        { domain: "jpa-query", code: "query.setParameter(\"id\", val)", meaning: "Asigna el valor al parámetro nombrado :id en JPQL" },
        { domain: "jpa-query", code: "query.getResultList()", meaning: "Ejecuta la consulta y devuelve una List<T> con todos los resultados" },

        // 4. Messaging MDB & JMS (8)
        { domain: "messaging", code: "@MessageDriven(activationConfig=...)", meaning: "Declara un MDB que escucha automáticamente una cola o tema JMS" },
        { domain: "messaging", code: "@ActivationConfigProperty", meaning: "Configura destinationLookup, destinationType y acknowledgeMode del MDB" },
        { domain: "messaging", code: "implements MessageListener", meaning: "Interfaz obligatoria del MDB que define onMessage(Message)" },
        { domain: "messaging", code: "((TextMessage) msg).getText()", meaning: "Extrae el contenido de texto de un mensaje JMS dentro de onMessage()" },
        { domain: "messaging", code: "@Inject JMSContext", meaning: "Contexto simplificado de JMS 2.0 para producir y enviar mensajes" },
        { domain: "messaging", code: "@Resource(lookup = \"java:/jms/...\")", meaning: "Inyecta la Queue o Topic JNDI para enviar mensajes" },
        { domain: "messaging", code: "jmsContext.createProducer().send(...)", meaning: "Envía el mensaje a la cola o tema destino en una sola línea" },
        { domain: "messaging", code: "@JMSDestinationDefinition", meaning: "Define la cola JMS desde Java sin editar standalone-full.xml" },

        // 5. REST Services JAX-RS (8)
        { domain: "rest", code: "@ApplicationPath(\"/api\")", meaning: "En una clase extends Application, activa JAX-RS y fija la ruta base" },
        { domain: "rest", code: "@PathParam(\"id\")", meaning: "Recibe un parámetro incrustado en la ruta URL como /items/{id}" },
        { domain: "rest", code: "@QueryParam(\"filtro\")", meaning: "Recibe un parámetro de consulta después del ? como ?filtro=activo" },
        { domain: "rest", code: "@Consumes(MediaType.APPLICATION_XML)", meaning: "Indica que el endpoint REST recibe un body en formato XML" },
        { domain: "rest", code: "@Produces(MediaType.APPLICATION_XML)", meaning: "Indica que el endpoint REST retorna su respuesta en formato XML" },
        { domain: "rest", code: "@XmlRootElement", meaning: "Anotación JAXB en la clase DTO/Entidad para serializarla a/desde XML" },
        { domain: "rest", code: "@GET / @POST / @PUT / @DELETE", meaning: "Verbos HTTP para leer, crear, actualizar y eliminar recursos REST" },
        { domain: "rest", code: "Response.status(201).entity(obj)", meaning: "Construye una respuesta HTTP con código personalizado y cuerpo" },

        // 6. Security (8)
        { domain: "security", code: "@RolesAllowed({\"ADMIN\"})", meaning: "Permite ejecutar el método únicamente a usuarios con rol ADMIN" },
        { domain: "security", code: "@RolesAllowed({\"ADMIN\",\"SUPERVISOR\"})", meaning: "Permite acceso si el usuario posee al menos uno de esos roles" },
        { domain: "security", code: "@PermitAll", meaning: "Permite invocar el método a cualquier usuario sin restricción de rol" },
        { domain: "security", code: "@DenyAll", meaning: "Prohíbe el acceso al método para absolutamente todos los roles" },
        { domain: "security", code: "@DeclareRoles({\"ADMIN\",\"USER\",\"SUPERVISOR\"})", meaning: "Declara los roles reconocidos en la clase para isUserInRole()" },
        { domain: "security", code: "@RunAs(\"ADMIN\")", meaning: "Ejecuta llamadas hacia otros EJBs usando temporalmente el rol ADMIN" },
        { domain: "security", code: "@Context SecurityContext", meaning: "Permite consultar isUserInRole() y getUserPrincipal() en JAX-RS" },
        { domain: "security", code: "<transport-guarantee>CONFIDENTIAL</...>", meaning: "En web.xml obliga a que la ruta solo funcione sobre HTTPS" },

        // 7. CDI & EJB (8)
        { domain: "cdi", code: "@Stateless", meaning: "Convierte una clase en EJB sin estado: pool automático y transacción JTA" },
        { domain: "cdi", code: "@Inject", meaning: "Inyecta automáticamente un EJB @Stateless, bean CDI o productor" },
        { domain: "cdi", code: "@ApplicationScoped", meaning: "Bean CDI con una única instancia compartida en toda la aplicación" },
        { domain: "cdi", code: "@RequestScoped", meaning: "Bean CDI que nace al llegar una petición HTTP y muere al responder" },
        { domain: "cdi", code: "@Produces + InjectionPoint", meaning: "Fábrica CDI para crear objetos como Logger sabiendo quién lo inyectó" },
        { domain: "cdi", code: "@Qualifier", meaning: "Anotación propia para elegir entre varias implementaciones del mismo tipo" },
        { domain: "cdi", code: "@PersistenceContext", meaning: "Inyecta el EntityManager gestionado por el contenedor dentro de un @Stateless" },
        { domain: "cdi", code: "WEB-INF/beans.xml", meaning: "Descriptor que habilita CDI en el WAR (bean-discovery-mode=\"all\")" }
    ],

    // =====================================================
    // JUEGO 2: 24 RETOS DE ARMA EL CÓDIGO (Enfocados en tu guía exacta)
    // =====================================================
    builderChallenges: [
        // 1. Bean Validation (4)
        {
            id: "b1",
            domain: "bean-validation",
            title: "Valida texto entre 0 y 120 caracteres y teléfono con formato 123-4567",
            template: `public class Cliente {
    {{0}}
    {{1}}(min = 0, max = 120)
    private String descripcion;

    {{2}}(regexp = "\\d{3}-\\d{4}")
    private String telefono;
}`,
            answers: ["@NotNull", "@Size", "@Pattern"],
            distractors: ["@Min", "@Regex", "@Digits"],
            mnemonic: "@Size(min = 0, max = 120) controla longitud y @Pattern(regexp = \"\\\\d{3}-\\\\d{4}\") valida el formato."
        },
        {
            id: "b2",
            domain: "bean-validation",
            title: "Valida un monto BigDecimal entre -999.99 y 999.99 con 5 dígitos y 2 decimales",
            template: `@Entity
public class Movimiento {
    {{0}}("-999.99")
    {{1}}("999.99")
    {{2}}(integer = 5, fraction = 2)
    {{3}}(precision = 5, scale = 2)
    private BigDecimal monto;
}`,
            answers: ["@DecimalMin", "@DecimalMax", "@Digits", "@Column"],
            distractors: ["@Min", "@Max", "@Size"],
            mnemonic: "Para BigDecimal: @DecimalMin / @DecimalMax (con comillas!), @Digits(integer, fraction) y en JPA @Column(precision, scale)."
        },
        {
            id: "b3",
            domain: "bean-validation",
            title: "Acepta solo fechas pasadas con mensaje personalizado y valida en cascada",
            template: `public class Persona {
    {{0}}(message = "Solo acepta fechas pasadas")
    private LocalDate fechaNacimiento;

    {{1}}
    private Direccion direccion;
}`,
            answers: ["@Past", "@Valid"],
            distractors: ["@Future", "@NotNull", "@Validate"],
            mnemonic: "@Past(message = \"...\") exige fechas anteriores a hoy; @Valid activa validación en cascada."
        },

        // 2. JPA Mapping (4)
        {
            id: "b4",
            domain: "jpa-mapping",
            title: "Unificación bidireccional: Employee (dueño LAZY) y Department (inverso)",
            template: `// En Employee:
{{0}}(fetch = FetchType.{{1}})
{{2}}(name = "department_id")
private Department department;

// En Department:
{{3}}(mappedBy = "department", fetch = FetchType.LAZY)
private List<Employee> employees;`,
            answers: ["@ManyToOne", "LAZY", "@JoinColumn", "@OneToMany"],
            distractors: ["EAGER", "@JoinTable", "@Embedded"],
            mnemonic: "Bidireccional 1:N = @ManyToOne + @JoinColumn en el hijo, y @OneToMany(mappedBy = \"...\") en el padre."
        },
        {
            id: "b5",
            domain: "jpa-mapping",
            title: "Define múltiples NamedQueries sobre una misma entidad JPA",
            template: `{{0}}({
    {{1}}(name = "Emp.all", query = "SELECT e FROM Employee e"),
    @NamedQuery(name = "Emp.byDept", query = "SELECT e FROM Employee e WHERE e.department.id = :id")
})
@Entity
public class Employee { }`,
            answers: ["@NamedQueries", "@NamedQuery"],
            distractors: ["@Queries", "@Query", "@Table"],
            mnemonic: "En Java 8 / JPA, varias consultas nombradas se agrupan con @NamedQueries({ @NamedQuery(...), ... })."
        },
        {
            id: "b6",
            domain: "jpa-mapping",
            title: "Mapea una relación Muchos-a-Muchos con tabla intermedia",
            template: `{{0}}(fetch = FetchType.LAZY)
{{1}}(
    name = "emp_project",
    joinColumns = @JoinColumn(name = "emp_id"),
    inverseJoinColumns = @JoinColumn(name = "proj_id")
)
private List<Project> projects;`,
            answers: ["@ManyToMany", "@JoinTable"],
            distractors: ["@OneToMany", "@JoinColumn", "@Embeddable"],
            mnemonic: "En @ManyToMany el lado dueño configura la tabla puente con @JoinTable."
        },

        // 3. JPA Query (4)
        {
            id: "b7",
            domain: "jpa-query",
            title: "Unifica dos tablas (Employee y Department) en JPQL cargando el departamento",
            template: `TypedQuery<Employee> q = em.createQuery(
    "SELECT e FROM Employee e {{0}} e.department d WHERE d.name = {{1}}",
    Employee.class
);
q.{{2}}("deptName", "Ventas");
List<Employee> lista = q.{{3}}();`,
            answers: ["JOIN FETCH", ":deptName", "setParameter", "getResultList"],
            distractors: ["INNER TABLE", "$deptName", "getSingleResult"],
            mnemonic: "JOIN FETCH une las dos tablas y trae la relación lista en una sola List<Employee>."
        },
        {
            id: "b8",
            domain: "jpa-query",
            title: "Llena una lista de DTOs combinando datos de dos entidades en JPQL",
            template: `TypedQuery<ResumenDTO> q = em.createQuery(
    "SELECT {{0}} com.app.ResumenDTO(e.name, d.name) FROM Employee e {{1}} e.department d",
    ResumenDTO.class
);
List<ResumenDTO> resumen = q.{{2}}();`,
            answers: ["new", "JOIN", "getResultList"],
            distractors: ["create", "UNION", "getSingleResult"],
            mnemonic: "SELECT new Paquete.ClaseDTO(campo1, campo2) llena una List<DTO> directamente desde JPQL."
        },
        {
            id: "b9",
            domain: "jpa-query",
            title: "Llena una lista de objetos hijos a partir de un objeto padre en JPQL",
            template: `TypedQuery<Employee> q = em.{{0}}(
    "SELECT e FROM Employee e WHERE e.department = :dept",
    Employee.class
);
q.{{1}}("dept", departamentoObj);
List<Employee> empleados = q.{{2}}();`,
            answers: ["createQuery", "setParameter", "getResultList"],
            distractors: ["createNamedQuery", "setObject", "getSingleResult"],
            mnemonic: "En JPQL puedes pasar un objeto entidad completo como parámetro (:dept) para obtener su lista asociada."
        },

        // 4. Messaging MDB & JMS (3)
        {
            id: "b10",
            domain: "messaging",
            title: "Crea un Message-Driven Bean (MDB) que escuche una cola JMS",
            template: `{{0}}(activationConfig = {
    {{1}}(propertyName = "destinationLookup", propertyValue = "java:/jms/queue/OrdersQueue"),
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "javax.jms.Queue")
})
public class OrderMDB implements {{2}} {
    @Override
    public void onMessage(Message msg) { }
}`,
            answers: ["@MessageDriven", "@ActivationConfigProperty", "MessageListener"],
            distractors: ["@Stateless", "@Resource", "JMSContext"],
            mnemonic: "MDB = @MessageDriven + @ActivationConfigProperty(destinationLookup, destinationType) + implements MessageListener."
        },
        {
            id: "b11",
            domain: "messaging",
            title: "Lee un TextMessage dentro de onMessage() en el MDB",
            template: `@Override
public void onMessage(Message message) {
    if (message instanceof {{0}}) {
        String texto = (({{1}}) message).{{2}}();
    }
}`,
            answers: ["TextMessage", "TextMessage", "getText"],
            distractors: ["ObjectMessage", "getBody", "readString"],
            mnemonic: "Para leer texto en un MDB, verifica instanceof TextMessage y llama getText()."
        },
        {
            id: "b12",
            domain: "messaging",
            title: "Envía un mensaje a la cola JMS desde un EJB @Stateless",
            template: `{{0}}
public class OrderProducer {
    {{1}}
    private JMSContext jmsContext;

    {{2}}(lookup = "java:/jms/queue/OrdersQueue")
    private Queue queue;

    public void enviar(String txt) {
        jmsContext.createProducer().send(queue, txt);
    }
}`,
            answers: ["@Stateless", "@Inject", "@Resource"],
            distractors: ["@MessageDriven", "@PersistenceContext", "@Context"],
            mnemonic: "Productor JMS 2.0: @Inject JMSContext + @Resource(lookup = ...) Queue."
        },

        // 5. REST Services JAX-RS (4)
        {
            id: "b13",
            domain: "rest",
            title: "Crea la clase principal REST que activa JAX-RS en /api",
            template: `{{0}}("/api")
public class RestApplication extends {{1}} {
}`,
            answers: ["@ApplicationPath", "Application"],
            distractors: ["@Path", "RestServlet", "@Stateless"],
            mnemonic: "La clase principal REST solo necesita @ApplicationPath(\"/api\") y extends javax.ws.rs.core.Application."
        },
        {
            id: "b14",
            domain: "rest",
            title: "Configura un endpoint que recibe y retorna XML (con @XmlRootElement)",
            template: `{{0}}
public class Producto { private String nombre; }

@POST
{{1}}(MediaType.APPLICATION_XML)
{{2}}(MediaType.APPLICATION_XML)
public Response crear(Producto body) {
    return Response.status(201).entity(body).build();
}`,
            answers: ["@XmlRootElement", "@Consumes", "@Produces"],
            distractors: ["@Entity", "@Accept", "@Returns"],
            mnemonic: "Para XML en JAX-RS: @XmlRootElement en la clase + @Consumes/@Produces(MediaType.APPLICATION_XML)."
        },
        {
            id: "b15",
            domain: "rest",
            title: "Recibe parámetro por ruta (@PathParam), por query (@QueryParam) y por body en @PUT",
            template: `{{0}}
@Path("/{id}")
@Consumes(MediaType.APPLICATION_JSON)
public Response actualizar(
        {{1}}("id") Long id,
        {{2}}("notificar") @DefaultValue("false") boolean notificar,
        Producto body) {
    return Response.ok(body).build();
}`,
            answers: ["@PUT", "@PathParam", "@QueryParam"],
            distractors: ["@GET", "@BodyParam", "@HeaderParam"],
            mnemonic: "El body (Producto body) NO lleva anotación de parámetro; {id} lleva @PathParam y ?notificar lleva @QueryParam."
        },
        {
            id: "b16",
            domain: "rest",
            title: "Elimina un recurso por ID usando @DELETE y devuelve 204 No Content",
            template: `{{0}}
@Path("/{id}")
public Response eliminar({{1}}("id") Long id) {
    service.delete(id);
    return Response.{{2}}().build();
}`,
            answers: ["@DELETE", "@PathParam", "noContent"],
            distractors: ["@POST", "@QueryParam", "ok"],
            mnemonic: "@DELETE con Response.noContent().build() devuelve HTTP 204 No Content."
        },

        // 6. Security (3)
        {
            id: "b17",
            domain: "security",
            title: "Declara roles ADMIN, USER y SUPERVISOR y protege los métodos",
            template: `{{0}}({"ADMIN", "USER", "SUPERVISOR"})
public class GestionService {
    {{1}}({"ADMIN"})
    public void borrarTodo() { }

    {{2}}
    public String estadoPublico() { return "OK"; }

    {{3}}
    public void metodoBloqueado() { }
}`,
            answers: ["@DeclareRoles", "@RolesAllowed", "@PermitAll", "@DenyAll"],
            distractors: ["@RunAs", "@Secured", "@AllowAll"],
            mnemonic: "@DeclareRoles declara roles en la clase; @RolesAllowed restringe; @PermitAll abre; @DenyAll bloquea a todos."
        },
        {
            id: "b18",
            domain: "security",
            title: "Permite acceso a ADMIN y SUPERVISOR en un endpoint REST",
            template: `@PUT
@Path("/{id}")
{{0}}({"ADMIN", "SUPERVISOR"})
public Response aprobar({{1}}("id") Long id) {
    return Response.ok().build();
}`,
            answers: ["@RolesAllowed", "@PathParam"],
            distractors: ["@DeclareRoles", "@QueryParam", "@PermitAll"],
            mnemonic: "@RolesAllowed({\"ADMIN\", \"SUPERVISOR\"}) acepta un arreglo de roles permitidos."
        },

        // 7. CDI & EJB (3)
        {
            id: "b19",
            domain: "cdi",
            title: "Crea un servicio EJB @Stateless e inyéctalo en un endpoint con @Inject",
            template: `{{0}}
public class EmployeeService {
    {{1}}
    private EntityManager em;
}

@Path("/employees")
public class EmployeeResource {
    {{2}}
    private EmployeeService service;
}`,
            answers: ["@Stateless", "@PersistenceContext", "@Inject"],
            distractors: ["@Entity", "@Resource", "@Produces"],
            mnemonic: "@Stateless crea un EJB transaccional con EntityManager (@PersistenceContext) y se inyecta con @Inject."
        },
        {
            id: "b20",
            domain: "cdi",
            title: "Productor CDI de Logger con InjectionPoint",
            template: `public class LoggerProducer {
    {{0}}
    {{1}}
    public Logger produceLogger({{2}} ip) {
        return Logger.getLogger(ip.getMember().getDeclaringClass().getName());
    }
}`,
            answers: ["@Produces", "@Dependent", "InjectionPoint"],
            distractors: ["@Stateless", "@Inject", "@ApplicationScoped"],
            mnemonic: "Para hacer @Inject Logger log; necesitas un método @Produces con InjectionPoint."
        }
    ],

    // =====================================================
    // BANCO DE 70 PREGUNTAS PRÁCTICAS DEL EXAMEN EX183 (10 por tema)
    // =====================================================
    quizQuestions: [
        // ---------- 1. BEAN VALIDATION (10) ----------
        {
            id: "q1",
            domain: "bean-validation",
            question: "¿Qué anotación valida que un campo String tenga entre 0 y 120 caracteres?",
            options: [
                "@Size(min = 0, max = 120)",
                "@Length(from = 0, to = 120)",
                "@Range(min = 0, max = 120)",
                "@Digits(min = 0, max = 120)"
            ],
            correct: 0,
            explanation: "@Size(min = 0, max = 120) es la anotación estándar de javax.validation.constraints para Strings y colecciones."
        },
        {
            id: "q2",
            domain: "bean-validation",
            question: "¿Cómo restringes un campo BigDecimal para que acepte valores únicamente entre -999.99 y 999.99?",
            options: [
                "@DecimalMin(\"-999.99\") y @DecimalMax(\"999.99\")",
                "@Min(-999.99) y @Max(999.99)",
                "@Size(min = -999, max = 999)",
                "@Pattern(regexp = \"-999.99..999.99\")"
            ],
            correct: 0,
            explanation: "@Min y @Max solo aceptan números enteros (long). Para decimales se usan @DecimalMin(\"...\") y @DecimalMax(\"...\") con String."
        },
        {
            id: "q3",
            domain: "bean-validation",
            question: "¿Qué anotaciones combinas en un campo BigDecimal para validar hasta 5 enteros y 2 decimales y mapear la columna en JPA?",
            options: [
                "@Digits(integer = 5, fraction = 2) y @Column(precision = 5, scale = 2)",
                "@Size(max = 5) y @Column(length = 2)",
                "@DecimalMax(\"5.2\") y @Column(size = 5)",
                "@Number(5, 2) y @Column(decimals = 2)"
            ],
            correct: 0,
            explanation: "@Digits(integer = 5, fraction = 2) valida en Bean Validation y @Column(precision = 5, scale = 2) define DECIMAL(5,2) en JPA."
        },
        {
            id: "q4",
            domain: "bean-validation",
            question: "¿Qué anotación valida que un número telefónico cumpla exactamente el formato 123-4567?",
            options: [
                "@Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")",
                "@Format(\"###-####\")",
                "@Size(min = 8, max = 8)",
                "@Digits(integer = 3, fraction = 4)"
            ],
            correct: 0,
            explanation: "@Pattern(regexp = \"\\\\d{3}-\\\\d{4}\") valida cualquier expresión regular en Java (con doble barra invertida en Strings Java)."
        },
        {
            id: "q5",
            domain: "bean-validation",
            question: "¿Cómo validas que una fecha sea estrictamente anterior a hoy y devuelva el texto \"Solo acepta fechas pasadas\"?",
            options: [
                "@Past(message = \"Solo acepta fechas pasadas\")",
                "@BeforeToday(text = \"Solo acepta fechas pasadas\")",
                "@DatePast(error = \"Solo acepta fechas pasadas\")",
                "@Future(message = \"Solo acepta fechas pasadas\")"
            ],
            correct: 0,
            explanation: "Todas las anotaciones de Bean Validation aceptan el atributo message = \"...\" para personalizar el mensaje."
        },
        {
            id: "q6",
            domain: "bean-validation",
            question: "¿Qué garantiza la anotación @NotNull sobre un atributo de una entidad o DTO?",
            options: [
                "Que el valor del atributo no puede ser null (funciona en cualquier tipo: String, BigDecimal, Date, objetos)",
                "Que un String no puede tener espacios en blanco",
                "Que una lista tiene al menos 1 elemento",
                "Que un número es mayor que cero"
            ],
            correct: 0,
            explanation: "@NotNull solo prohíbe null. Si además quieres prohibir texto vacío o espacios en Strings, usa @NotBlank."
        },
        {
            id: "q7",
            domain: "bean-validation",
            question: "Para que un endpoint REST @POST valide automáticamente el objeto recibido en el body, ¿qué anotación debes poner en el parámetro?",
            snippet: "public Response crear(??? Cliente cliente)",
            options: [
                "@Valid",
                "@NotNull únicamente",
                "@ValidateBean",
                "@Check"
            ],
            correct: 0,
            explanation: "Al poner @Valid antes del parámetro (ej. @Valid Cliente cliente), JAX-RS ejecuta todas las reglas de Bean Validation."
        },
        {
            id: "q8",
            domain: "bean-validation",
            question: "En @Column(precision = 5, scale = 2), ¿qué representan precision y scale en JPA?",
            options: [
                "precision = total de dígitos (5) y scale = cantidad de decimales a la derecha del punto (2)",
                "precision = decimales (5) y scale = enteros (2)",
                "precision = longitud en caracteres y scale = zona horaria",
                "precision = valor mínimo y scale = valor máximo"
            ],
            correct: 0,
            explanation: "En SQL/JPA, precision es el total de dígitos y scale son los decimales (ej. precision=5, scale=2 permite hasta 999.99)."
        },
        {
            id: "q9",
            domain: "bean-validation",
            question: "¿Qué diferencia hay entre @Past y @PastOrPresent en Bean Validation 2.0 (Java EE 8)?",
            options: [
                "@Past exige una fecha estrictamente anterior a hoy; @PastOrPresent acepta fechas pasadas o la fecha actual",
                "Son idénticas",
                "@PastOrPresent solo sirve para java.lang.String",
                "@Past incluye el día de mañana"
            ],
            correct: 0,
            explanation: "Bean Validation 2.0 (Java EE 8) incluye @Past, @PastOrPresent, @Future y @FutureOrPresent."
        },
        {
            id: "q10",
            domain: "bean-validation",
            question: "Si un campo tiene @Size(min = 0, max = 120) SIN @NotNull, ¿qué pasa cuando su valor es null?",
            options: [
                "Pasa como válido, porque @Size considera null como válido salvo que también tenga @NotNull",
                "Falla automáticamente",
                "Lanza NullPointerException",
                "Lo convierte en cadena vacía \"\""
            ],
            correct: 0,
            explanation: "En Bean Validation, @Size, @Pattern, @Digits y @Past ignoran null; si es obligatorio debes agregar @NotNull."
        },

        // ---------- 2. JPA MAPPING (10) ----------
        {
            id: "q11",
            domain: "jpa-mapping",
            question: "En una relación bidireccional Department (1) <-> Employee (N), ¿cómo se anotan ambos lados correctamente?",
            options: [
                "@ManyToOne + @JoinColumn(name=\"dept_id\") en Employee, y @OneToMany(mappedBy=\"department\") en Department",
                "@OneToMany + @JoinColumn en Department, y @ManyToOne(mappedBy=\"employees\") en Employee",
                "@JoinColumn en ambos lados sin mappedBy",
                "@ManyToOne en ambos lados"
            ],
            correct: 0,
            explanation: "En bidireccional 1:N, el lado @ManyToOne es el dueño (@JoinColumn) y el lado @OneToMany apunta al atributo con mappedBy."
        },
        {
            id: "q12",
            domain: "jpa-mapping",
            question: "¿Cuál es el tipo de carga (FetchType) por defecto en JPA para @OneToMany, @ManyToMany, @ManyToOne y @OneToOne?",
            options: [
                "LAZY para @OneToMany y @ManyToMany; EAGER para @ManyToOne y @OneToOne",
                "EAGER para todos",
                "LAZY para todos",
                "EAGER para @OneToMany y LAZY para @ManyToOne"
            ],
            correct: 0,
            explanation: "Regla de oro: todo lo que termina en 'ToMany' es LAZY por defecto; todo lo que termina en 'ToOne' es EAGER por defecto."
        },
        {
            id: "q13",
            domain: "jpa-mapping",
            question: "¿Qué diferencia práctica hay entre FetchType.LAZY y FetchType.EAGER al consultar una entidad?",
            options: [
                "LAZY carga la relación solo cuando se accede a ella; EAGER la trae inmediatamente junto con la entidad principal",
                "LAZY guarda los datos más lento en la base de datos",
                "EAGER evita usar claves foráneas",
                "LAZY solo funciona en @Id"
            ],
            correct: 0,
            explanation: "LAZY ahorra memoria y SQL innecesarios; EAGER trae siempre la relación en el mismo momento."
        },
        {
            id: "q14",
            domain: "jpa-mapping",
            question: "¿Cómo declaras dos o más consultas nombradas (@NamedQuery) sobre la misma clase @Entity en Java 8?",
            options: [
                "Envolviéndolas dentro de @NamedQueries({ @NamedQuery(...), @NamedQuery(...) })",
                "Escribiendo @QueryList encima de la clase",
                "Solo se permite una @NamedQuery por entidad",
                "Poniéndolas dentro de persistence.xml únicamente"
            ],
            correct: 0,
            explanation: "@NamedQueries({ @NamedQuery(name=..., query=...), @NamedQuery(...) }) agrupa múltiples consultas en la entidad."
        },
        {
            id: "q15",
            domain: "jpa-mapping",
            question: "En una relación bidireccional @OneToOne entre Usuario y Perfil, ¿cómo se configura el lado inverso?",
            options: [
                "@OneToOne(mappedBy = \"usuario\") en Usuario, y @OneToOne + @JoinColumn(name = \"usuario_id\") en Perfil",
                "@OneToOne + @JoinColumn en ambos lados",
                "@ManyToOne(mappedBy = \"usuario\")",
                "No existe mappedBy en @OneToOne"
            ],
            correct: 0,
            explanation: "Igual que en 1:N, un lado tiene la FK (@JoinColumn) y el otro usa mappedBy para unificar la relación bidireccional."
        },
        {
            id: "q16",
            domain: "jpa-mapping",
            question: "¿Qué anotación se usa en una relación @ManyToMany para especificar la tabla intermedia y sus dos claves foráneas?",
            options: [
                "@JoinTable(name = \"...\", joinColumns = @JoinColumn(...), inverseJoinColumns = @JoinColumn(...))",
                "@JoinColumn(table = \"...\")",
                "@BridgeTable(name = \"...\")",
                "@Embeddable"
            ],
            correct: 0,
            explanation: "@JoinTable define el nombre de la tabla puente, joinColumns (dueño) e inverseJoinColumns (lado inverso)."
        },
        {
            id: "q17",
            domain: "jpa-mapping",
            question: "¿Qué debes hacer en Java cuando agregas un Employee a un Department en una relación bidireccional para mantener ambos lados sincronizados?",
            options: [
                "department.getEmployees().add(emp); y también emp.setDepartment(department);",
                "Solo department.getEmployees().add(emp); y JPA actualiza emp automáticamente en memoria",
                "Llamar a em.join(department, emp)",
                "Nada, el constructor vacío lo hace solo"
            ],
            correct: 0,
            explanation: "JPA persiste la FK leyendo el lado dueño (emp.getDepartment()), por eso en bidireccional SIEMPRE se actualizan ambos lados."
        },
        {
            id: "q18",
            domain: "jpa-mapping",
            question: "¿Qué anotación se usa para incrustar un objeto de valor (como Direccion) dentro de la tabla de una entidad principal?",
            options: [
                "@Embeddable en Direccion y @Embedded en el atributo de la entidad",
                "@Embedded en Direccion y @Embeddable en la entidad",
                "@Entity en Direccion y @Transient en la entidad",
                "@OneToMany en Direccion"
            ],
            correct: 0,
            explanation: "@Embeddable marca la clase reutilizable y @Embedded incrusta sus columnas en la tabla principal."
        },
        {
            id: "q19",
            domain: "jpa-mapping",
            question: "¿Cómo aseguras que un atributo Enum se guarde con su nombre de texto en la base de datos?",
            options: [
                "@Enumerated(EnumType.STRING)",
                "@Enumerated(EnumType.ORDINAL)",
                "@Column(type = \"STRING\")",
                "@StringEnum"
            ],
            correct: 0,
            explanation: "Por defecto JPA guarda el número ordinal (0,1,2); @Enumerated(EnumType.STRING) guarda el nombre exacto del Enum."
        },
        {
            id: "q20",
            domain: "jpa-mapping",
            question: "¿Qué hace cascade = CascadeType.ALL en @OneToMany(mappedBy = \"department\", cascade = CascadeType.ALL)?",
            options: [
                "Propaga persist, merge, remove y refresh del padre (Department) automáticamente hacia sus hijos (employees)",
                "Cambia el FetchType a EAGER",
                "Crea automáticamente una @NamedQuery",
                "Impide borrar empleados"
            ],
            correct: 0,
            explanation: "CascadeType.ALL aplica todas las operaciones del EntityManager del padre a la lista de hijos."
        },

        // ---------- 3. JPA QUERY (10) ----------
        {
            id: "q21",
            domain: "jpa-query",
            question: "¿Cuál consulta JPQL unifica Employee y Department usando un JOIN y filtra por nombre de departamento?",
            options: [
                "SELECT e FROM Employee e JOIN e.department d WHERE d.name = :deptName",
                "SELECT * FROM employee INNER JOIN department ON employee.dept_id = department.id",
                "SELECT e FROM Employee e UNION Department d WHERE d.name = :deptName",
                "SELECT e FROM Employee e MERGE e.department"
            ],
            correct: 0,
            explanation: "En JPQL el JOIN navega por el atributo de la entidad (JOIN e.department d) sin necesidad de escribir la cláusula ON."
        },
        {
            id: "q22",
            domain: "jpa-query",
            question: "¿Qué diferencia hay entre JOIN y JOIN FETCH en una consulta JPQL?",
            options: [
                "JOIN solo permite filtrar/unir; JOIN FETCH además carga la entidad relacionada en memoria en la misma consulta",
                "JOIN FETCH borra registros duplicados de la BD",
                "JOIN no funciona con @ManyToOne",
                "No existe diferencia alguna"
            ],
            correct: 0,
            explanation: "JOIN FETCH inicializa relaciones LAZY en un solo viaje SQL, ideal para devolver objetos completos en REST."
        },
        {
            id: "q23",
            domain: "jpa-query",
            question: "¿Cómo llenas una List<Employee> a partir de un objeto Department recibido como parámetro en JPQL?",
            options: [
                "em.createQuery(\"SELECT e FROM Employee e WHERE e.department = :dept\", Employee.class).setParameter(\"dept\", dept).getResultList()",
                "em.createQuery(\"SELECT * FROM Employee WHERE dept_id = \" + dept).list()",
                "em.findList(Employee.class, dept)",
                "em.merge(dept).toList()"
            ],
            correct: 0,
            explanation: "JPQL permite comparar directamente la relación con el objeto entidad (:dept) y llenar la List con getResultList()."
        },
        {
            id: "q24",
            domain: "jpa-query",
            question: "¿Cómo llenas una List<ResumenDTO> unificando campos de dos tablas (Employee y Department) en JPQL?",
            options: [
                "SELECT new com.app.ResumenDTO(e.name, d.name) FROM Employee e JOIN e.department d",
                "SELECT e.name, d.name INTO ResumenDTO FROM Employee e, Department d",
                "SELECT DTO(e.name, d.name) FROM Employee e",
                "CAST(e, d AS ResumenDTO)"
            ],
            correct: 0,
            explanation: "La expresión constructor SELECT new paquete.Clase(campos...) llena directamente una List<ResumenDTO>."
        },
        {
            id: "q25",
            domain: "jpa-query",
            question: "¿Qué hace LEFT JOIN en JPQL: SELECT d FROM Department d LEFT JOIN FETCH d.employees?",
            options: [
                "Trae todos los departamentos (incluso los que tienen 0 empleados) junto con sus empleados",
                "Solo trae departamentos que tengan al menos 1 empleado",
                "Solo trae los empleados sin departamento",
                "Ordena los departamentos a la izquierda"
            ],
            correct: 0,
            explanation: "LEFT JOIN conserva todos los registros del lado izquierdo (Department) aunque su lista de empleados esté vacía."
        },
        {
            id: "q26",
            domain: "jpa-query",
            question: "¿Cómo ejecutas una @NamedQuery llamada \"Employee.findByDept\" pasando el parámetro :deptName?",
            options: [
                "em.createNamedQuery(\"Employee.findByDept\", Employee.class).setParameter(\"deptName\", \"TI\").getResultList()",
                "em.createQuery(\"Employee.findByDept\").setParameter(\":deptName\", \"TI\").getResultList()",
                "em.runNamedQuery(\"Employee.findByDept\", \"TI\")",
                "em.find(\"Employee.findByDept\", \"TI\")"
            ],
            correct: 0,
            explanation: "Se usa em.createNamedQuery(nombre, Clase.class) y setParameter(\"deptName\", valor) sin los dos puntos."
        },
        {
            id: "q27",
            domain: "jpa-query",
            question: "¿Cómo obtienes directamente la lista de empleados desde la colección de un Department en JPQL?",
            options: [
                "SELECT e FROM Department d JOIN d.employees e WHERE d.id = :id",
                "SELECT d.employees.* FROM Department d",
                "SELECT LIST(e) FROM Department d",
                "GET e FROM Department.employees"
            ],
            correct: 0,
            explanation: "Haciendo JOIN d.employees e y seleccionando e obtienes una List<Employee> limpia y tipada."
        },
        {
            id: "q28",
            domain: "jpa-query",
            question: "¿Qué métodos de TypedQuery se usan para paginar resultados (offset y límite)?",
            options: [
                "query.setFirstResult(offset) y query.setMaxResults(limit)",
                "query.setOffset(offset) y query.setLimit(limit)",
                "query.setPage(1) y query.setSize(10)",
                "query.limit(10)"
            ],
            correct: 0,
            explanation: "En JPA la paginación siempre se configura con setFirstResult((pagina - 1) * tamano) y setMaxResults(tamano)."
        },
        {
            id: "q29",
            domain: "jpa-query",
            question: "¿Cómo evitas filas duplicadas de Department cuando haces SELECT d FROM Department d LEFT JOIN FETCH d.employees?",
            options: [
                "Usando SELECT DISTINCT d FROM Department d LEFT JOIN FETCH d.employees",
                "Usando SELECT UNIQUE d FROM Department d",
                "Agregando GROUP BY d.employees",
                "Usando getSingleResult()"
            ],
            correct: 0,
            explanation: "SELECT DISTINCT d evita que el padre aparezca repetido una vez por cada hijo devuelto por el JOIN FETCH."
        },
        {
            id: "q30",
            domain: "jpa-query",
            question: "¿Cómo llenas una List<String> solo con los nombres de los empleados de un departamento en JPQL?",
            options: [
                "em.createQuery(\"SELECT e.name FROM Employee e WHERE e.department.id = :id\", String.class).setParameter(\"id\", id).getResultList()",
                "em.createQuery(\"SELECT e FROM Employee e\", String.class).getResultList()",
                "em.createNativeQuery(\"SELECT name FROM Employee\", String.class)",
                "em.find(String.class, id)"
            ],
            correct: 0,
            explanation: "Seleccionar un atributo específico (SELECT e.name) con String.class llena directamente una List<String>."
        },

        // ---------- 4. MESSAGING MDB & JMS (10) ----------
        {
            id: "q31",
            domain: "messaging",
            question: "¿Qué anotación e interfaz son obligatorias para crear un Message-Driven Bean (MDB) en Java EE 8?",
            options: [
                "@MessageDriven(activationConfig = {...}) e implements javax.jms.MessageListener",
                "@Stateless e implements java.io.Serializable",
                "@JMSListener e implements Runnable",
                "@ApplicationScoped e implements MessageConsumer"
            ],
            correct: 0,
            explanation: "Un MDB siempre se anota con @MessageDriven e implementa MessageListener con el método onMessage(Message)."
        },
        {
            id: "q32",
            domain: "messaging",
            question: "¿Qué dos @ActivationConfigProperty son esenciales en un @MessageDriven para escuchar una cola?",
            options: [
                "destinationLookup (nombre JNDI de la cola) y destinationType (\"javax.jms.Queue\")",
                "queueHost y queuePort",
                "username y password",
                "tableName y columnName"
            ],
            correct: 0,
            explanation: "destinationLookup apunta al JNDI (ej. java:/jms/queue/OrdersQueue) y destinationType indica javax.jms.Queue o javax.jms.Topic."
        },
        {
            id: "q33",
            domain: "messaging",
            question: "¿Cómo inyectas el contexto JMS 2.0 y la cola destino en un EJB productor para enviar un mensaje?",
            options: [
                "@Inject private JMSContext jmsContext; y @Resource(lookup = \"java:/jms/queue/MiCola\") private Queue cola;",
                "@Resource private JMSContext jmsContext; y @Inject private Queue cola;",
                "@PersistenceContext private JMSContext jmsContext;",
                "@Context private JMSContext jmsContext;"
            ],
            correct: 0,
            explanation: "JMSContext se inyecta con @Inject; la Queue o Topic JNDI se inyecta con @Resource(lookup = \"...\")."
        },
        {
            id: "q34",
            domain: "messaging",
            question: "¿Qué línea envía un texto a una Queue usando JMSContext en JMS 2.0?",
            options: [
                "jmsContext.createProducer().send(miCola, \"Hola JMS\");",
                "jmsContext.sendQueue(miCola, \"Hola JMS\");",
                "miCola.publish(\"Hola JMS\");",
                "jmsContext.onMessage(\"Hola JMS\");"
            ],
            correct: 0,
            explanation: "jmsContext.createProducer().send(destino, cuerpo) crea y envía el TextMessage en una sola línea."
        },
        {
            id: "q35",
            domain: "messaging",
            question: "Dentro de onMessage(Message message) en un MDB, ¿cómo obtienes el String enviado como TextMessage?",
            options: [
                "if (message instanceof TextMessage) { String txt = ((TextMessage) message).getText(); }",
                "String txt = message.toString();",
                "String txt = message.getString();",
                "String txt = message.readText();"
            ],
            correct: 0,
            explanation: "Se hace cast a TextMessage y se invoca getText() (dentro de try/catch JMSException)."
        },
        {
            id: "q36",
            domain: "messaging",
            question: "¿Cómo creas una cola JMS desde código Java sin modificar standalone-full.xml?",
            options: [
                "@JMSDestinationDefinition(name = \"java:/jms/queue/Orders\", interfaceName = \"javax.jms.Queue\", destinationName = \"Orders\")",
                "@QueueDefinition(\"Orders\")",
                "@MessageDriven(create = true)",
                "@Resource(create = \"java:/jms/queue/Orders\")"
            ],
            correct: 0,
            explanation: "@JMSDestinationDefinition registra la cola automáticamente en JNDI al desplegar la aplicación."
        },
        {
            id: "q37",
            domain: "messaging",
            question: "¿Qué diferencia hay entre destinationType = \"javax.jms.Queue\" y \"javax.jms.Topic\"?",
            options: [
                "Queue entrega cada mensaje a un solo consumidor (Punto-a-Punto); Topic entrega copia a todos los suscriptores (Pub/Sub)",
                "Topic solo acepta XML y Queue solo JSON",
                "Queue es síncrono y Topic es bloqueante",
                "No hay diferencia"
            ],
            correct: 0,
            explanation: "Queue = 1 mensaje → 1 receptor. Topic = 1 mensaje → todos los suscriptores activos."
        },
        {
            id: "q38",
            domain: "messaging",
            question: "¿Cómo adjuntas una propiedad personalizada (ej. sender = \"Vicente\") al enviar un mensaje con JMSProducer?",
            options: [
                "jmsContext.createProducer().setProperty(\"sender\", \"Vicente\").send(queue, texto);",
                "jmsContext.addHeader(\"sender\", \"Vicente\");",
                "queue.setProperty(\"sender\", \"Vicente\");",
                "No se pueden agregar propiedades en JMS 2.0"
            ],
            correct: 0,
            explanation: "JMSProducer usa estilo fluido: .setProperty(\"clave\", \"valor\").send(queue, texto), y el MDB la lee con message.getStringProperty(\"clave\")."
        },
        {
            id: "q39",
            domain: "messaging",
            question: "¿Qué propiedad de @ActivationConfigProperty filtra qué mensajes recibe un MDB según sus propiedades?",
            options: [
                "@ActivationConfigProperty(propertyName = \"messageSelector\", propertyValue = \"tipo = 'URGENTE'\")",
                "@ActivationConfigProperty(propertyName = \"filterBy\", propertyValue = \"URGENTE\")",
                "@ActivationConfigProperty(propertyName = \"where\", propertyValue = \"URGENTE\")",
                "@ActivationConfigProperty(propertyName = \"only\", propertyValue = \"URGENTE\")"
            ],
            correct: 0,
            explanation: "messageSelector usa condiciones tipo SQL sobre headers/propiedades del mensaje JMS."
        },
        {
            id: "q40",
            domain: "messaging",
            question: "¿Qué valor de acknowledgeMode se configura habitualmente en un MDB para confirmar automáticamente la recepción?",
            options: [
                "\"Auto-acknowledge\"",
                "\"Manual-confirm\"",
                "\"Fast-ack\"",
                "\"No-ack\""
            ],
            correct: 0,
            explanation: "propertyName = \"acknowledgeMode\", propertyValue = \"Auto-acknowledge\" confirma el mensaje al finalizar onMessage()."
        },

        // ---------- 5. REST SERVICES WITH JAX-RS (10) ----------
        {
            id: "q41",
            domain: "rest",
            question: "¿Cómo creas la clase principal REST que habilita JAX-RS en la ruta base /api?",
            options: [
                "@ApplicationPath(\"/api\") public class RestApplication extends Application { }",
                "@Path(\"/api\") public class RestApplication { }",
                "@RestController(\"/api\") public class RestApplication { }",
                "@EnableJaxRs(\"/api\") public interface RestApplication { }"
            ],
            correct: 0,
            explanation: "La clase principal REST extiende javax.ws.rs.core.Application y lleva @ApplicationPath(\"/api\")."
        },
        {
            id: "q42",
            domain: "rest",
            question: "¿Qué anotaciones usas para recibir un parámetro desde la ruta (/productos/15) y otro desde query (?moneda=USD)?",
            options: [
                "@PathParam(\"id\") Long id  y  @QueryParam(\"moneda\") String moneda",
                "@QueryParam(\"id\") Long id  y  @PathParam(\"moneda\") String moneda",
                "@Param(\"id\") Long id  y  @UrlParam(\"moneda\") String moneda",
                "@BodyParam(\"id\") Long id  y  @HeaderParam(\"moneda\") String moneda"
            ],
            correct: 0,
            explanation: "Lo que va entre llaves /{id} usa @PathParam(\"id\"); lo que va después del ? usa @QueryParam(\"moneda\")."
        },
        {
            id: "q43",
            domain: "rest",
            question: "En un endpoint @POST o @PUT, ¿qué anotación necesita el parámetro que recibe el objeto del BODY (JSON o XML)?",
            snippet: "@POST @Consumes(MediaType.APPLICATION_JSON)\npublic Response crear(Producto producto)",
            options: [
                "Ninguna anotación de parámetro (solo @Consumes en el método/clase, y opcionalmente @Valid)",
                "@Body Producto producto",
                "@RequestBody Producto producto",
                "@PathParam(\"body\") Producto producto"
            ],
            correct: 0,
            explanation: "En JAX-RS el parámetro de entidad (body) va SIN anotación @RequestBody; JAX-RS lo deserializa usando @Consumes."
        },
        {
            id: "q44",
            domain: "rest",
            question: "¿Qué anotaciones necesitas para que un endpoint REST reciba XML y retorne XML?",
            options: [
                "@Consumes(MediaType.APPLICATION_XML) y @Produces(MediaType.APPLICATION_XML) (más @XmlRootElement en el DTO/Entidad)",
                "@XmlInput y @XmlOutput",
                "@Format(\"XML\") en el método",
                "@Produces(\"text/html\")"
            ],
            correct: 0,
            explanation: "JAX-RS usa @Consumes/@Produces(MediaType.APPLICATION_XML) y JAXB requiere @XmlRootElement en la clase."
        },
        {
            id: "q45",
            domain: "rest",
            question: "¿Cómo permites que un mismo endpoint retorne tanto JSON como XML según el header Accept del cliente?",
            options: [
                "@Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})",
                "@Produces(\"JSON+XML\")",
                "@Produces(MediaType.ANY_DATA)",
                "No se puede, hay que crear dos endpoints distintos"
            ],
            correct: 0,
            explanation: "@Produces y @Consumes aceptan arreglos de MediaType para negociación de contenido automática."
        },
        {
            id: "q46",
            domain: "rest",
            question: "¿Cuál asociación entre verbo HTTP JAX-RS y operación CRUD es la correcta?",
            options: [
                "@GET = consultar, @POST = crear, @PUT = actualizar, @DELETE = eliminar",
                "@GET = crear, @POST = consultar, @PUT = eliminar, @DELETE = actualizar",
                "@PUT = crear únicamente, @POST = eliminar",
                "@GET = actualizar, @DELETE = consultar"
            ],
            correct: 0,
            explanation: "Estándar REST: @GET leer, @POST crear (201), @PUT actualizar (200), @DELETE borrar (204)."
        },
        {
            id: "q47",
            domain: "rest",
            question: "¿Cómo estableces un valor por defecto \"10\" cuando el cliente no envía @QueryParam(\"limit\")?",
            options: [
                "@QueryParam(\"limit\") @DefaultValue(\"10\") int limit",
                "@QueryParam(value = \"limit\", default = 10) int limit",
                "@Optional(\"10\") int limit",
                "@Fallback(\"10\") int limit"
            ],
            correct: 0,
            explanation: "@DefaultValue(\"10\") siempre recibe un String y se coloca junto a @QueryParam, @PathParam o @HeaderParam."
        },
        {
            id: "q48",
            domain: "rest",
            question: "¿Qué anotación JAXB debes colocar sobre la clase Empleado para que JAX-RS pueda convertirla a XML?",
            options: [
                "@XmlRootElement",
                "@XmlEntity",
                "@ProducesXml",
                "@SerializableXml"
            ],
            correct: 0,
            explanation: "@XmlRootElement (de javax.xml.bind.annotation) indica a JAXB que esa clase puede ser el elemento raíz de un XML."
        },
        {
            id: "q49",
            domain: "rest",
            question: "En @PUT @Path(\"/{id}\"), ¿cómo recibes el ID de la URL y el objeto actualizado del body al mismo tiempo?",
            options: [
                "public Response update(@PathParam(\"id\") Long id, Producto producto)",
                "public Response update(@QueryParam(\"id\") Long id, @Body Producto producto)",
                "public Response update(Long id, Producto producto)",
                "No se puede combinar @PathParam con un body en @PUT"
            ],
            correct: 0,
            explanation: "El ID de la ruta lleva @PathParam(\"id\") y el body va directamente como parámetro sin anotación."
        },
        {
            id: "q50",
            domain: "rest",
            question: "¿Qué respuesta devuelve Response.status(Response.Status.CREATED).entity(obj).build()?",
            options: [
                "HTTP 201 Created con el objeto serializado (JSON o XML) en el cuerpo",
                "HTTP 200 OK vacío",
                "HTTP 204 No Content",
                "HTTP 400 Bad Request"
            ],
            correct: 0,
            explanation: "Response.Status.CREATED corresponde al código 201 y .entity(obj) coloca el objeto en el cuerpo de la respuesta."
        },

        // ---------- 6. SECURITY (10) ----------
        {
            id: "q51",
            domain: "security",
            question: "¿Cómo restringes un método para que SOLO usuarios con el rol ADMIN puedan ejecutarlo?",
            options: [
                "@RolesAllowed({\"ADMIN\"})",
                "@DeclareRoles({\"ADMIN\"})",
                "@PermitAll(\"ADMIN\")",
                "@OnlyRole(\"ADMIN\")"
            ],
            correct: 0,
            explanation: "@RolesAllowed({\"ADMIN\"}) (o @RolesAllowed(\"ADMIN\")) exige que el usuario autenticado tenga el rol ADMIN."
        },
        {
            id: "q52",
            domain: "security",
            question: "¿Para qué sirve @DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"}) a nivel de clase?",
            options: [
                "Declara los roles de seguridad usados por el componente (necesario para consultar isUserInRole())",
                "Da permisos de administrador a todos los usuarios",
                "Bloquea todos los métodos de la clase",
                "Reemplaza a @RolesAllowed en todos los métodos"
            ],
            correct: 0,
            explanation: "@DeclareRoles registra la lista de roles que la clase utiliza para autorización declarativa o programática."
        },
        {
            id: "q53",
            domain: "security",
            question: "¿Qué anotación permite que CUALQUIER usuario (autenticado o no, sin importar rol) invoque un método?",
            options: [
                "@PermitAll",
                "@RolesAllowed(\"*\")",
                "@PublicAccess",
                "@AllowAll"
            ],
            correct: 0,
            explanation: "@PermitAll abre el método a todos y sobrescribe un @RolesAllowed colocado a nivel de clase."
        },
        {
            id: "q54",
            domain: "security",
            question: "¿Qué anotación bloquea por completo un método para que NINGÚN rol pueda invocarlo?",
            options: [
                "@DenyAll",
                "@RolesAllowed({})",
                "@BlockAll",
                "@Forbidden"
            ],
            correct: 0,
            explanation: "@DenyAll prohíbe la ejecución del método para todos los usuarios sin excepción."
        },
        {
            id: "q55",
            domain: "security",
            question: "¿Cómo permites acceso a un método tanto al rol ADMIN como al rol SUPERVISOR?",
            options: [
                "@RolesAllowed({\"ADMIN\", \"SUPERVISOR\"})",
                "@RolesAllowed(\"ADMIN, SUPERVISOR\")",
                "@DeclareRoles({\"ADMIN\", \"SUPERVISOR\"})",
                "@PermitAll({\"ADMIN\", \"SUPERVISOR\"})"
            ],
            correct: 0,
            explanation: "Se pasa un arreglo de Strings: @RolesAllowed({\"ADMIN\", \"SUPERVISOR\"})."
        },
        {
            id: "q56",
            domain: "security",
            question: "Si la clase tiene @RolesAllowed({\"USER\"}) y un método dentro tiene @RolesAllowed({\"ADMIN\"}), ¿quién puede llamar ese método?",
            options: [
                "Solo ADMIN (la anotación a nivel de método sobrescribe la de nivel de clase)",
                "Tanto USER como ADMIN",
                "Solo USER",
                "Nadie"
            ],
            correct: 0,
            explanation: "En seguridad Java EE, la regla del método siempre reemplaza a la regla general de la clase."
        },
        {
            id: "q57",
            domain: "security",
            question: "¿Cómo verificas programáticamente dentro de un recurso REST si el usuario tiene el rol SUPERVISOR?",
            options: [
                "Inyectando @Context SecurityContext sc; y llamando sc.isUserInRole(\"SUPERVISOR\")",
                "Inyectando @Inject RoleChecker rc;",
                "Llamando @RolesAllowed.check(\"SUPERVISOR\")",
                "Usando System.getProperty(\"role\")"
            ],
            correct: 0,
            explanation: "@Context SecurityContext expone isUserInRole(\"ROL\") y getUserPrincipal()."
        },
        {
            id: "q58",
            domain: "security",
            question: "¿De qué paquete provienen @RolesAllowed, @PermitAll, @DenyAll y @DeclareRoles?",
            options: [
                "javax.annotation.security",
                "javax.ws.rs.security",
                "javax.ejb.security",
                "javax.security.roles"
            ],
            correct: 0,
            explanation: "Todas esas anotaciones estándar están en javax.annotation.security.*."
        },
        {
            id: "q59",
            domain: "security",
            question: "¿Qué hace @RunAs(\"ADMIN\") colocada en un EJB @Stateless?",
            options: [
                "Ejecuta las llamadas salientes hacia otros EJBs usando la identidad del rol ADMIN",
                "Ejecuta el método al iniciar WildFly",
                "Convierte la clase en pública sin autenticación",
                "Crea un usuario llamado ADMIN en la BD"
            ],
            correct: 0,
            explanation: "@RunAs propaga el rol indicado cuando ese componente llama a otro componente protegido."
        },
        {
            id: "q60",
            domain: "security",
            question: "En web.xml, ¿qué valor dentro de <transport-guarantee> exige conexión cifrada HTTPS?",
            options: [
                "CONFIDENTIAL",
                "HTTPS",
                "SECURE",
                "TLS"
            ],
            correct: 0,
            explanation: "<transport-guarantee>CONFIDENTIAL</transport-guarantee> obliga a usar HTTPS."
        },

        // ---------- 7. CDI & EJB (@Inject, @Stateless) (10) ----------
        {
            id: "q61",
            domain: "cdi",
            question: "¿Cómo marcas una clase de servicio/repositorio para que sea un EJB sin estado con transacciones JTA automáticas?",
            options: [
                "@Stateless",
                "@Entity",
                "@ApplicationPath",
                "@MessageDriven"
            ],
            correct: 0,
            explanation: "@Stateless (javax.ejb.Stateless) crea un EJB sin estado, manejado en pool y transaccional por defecto."
        },
        {
            id: "q62",
            domain: "cdi",
            question: "¿Qué anotación estándar de CDI se usa para inyectar un EJB @Stateless o un bean CDI dentro de un recurso REST?",
            options: [
                "@Inject",
                "@Autowired",
                "@Produces",
                "@Context"
            ],
            correct: 0,
            explanation: "En Java EE 8, @Inject (javax.inject.Inject) inyecta tanto beans CDI como EJBs @Stateless."
        },
        {
            id: "q63",
            domain: "cdi",
            question: "Dentro de un EJB @Stateless, ¿qué anotación inyecta el EntityManager gestionado por el contenedor?",
            options: [
                "@PersistenceContext private EntityManager em;",
                "@Resource private EntityManager em;",
                "@Context private EntityManager em;",
                "@Stateless private EntityManager em;"
            ],
            correct: 0,
            explanation: "@PersistenceContext inyecta el EntityManager enlazado a la transacción JTA del @Stateless."
        },
        {
            id: "q64",
            domain: "cdi",
            question: "¿Cuáles son los 3 lugares válidos donde puedes colocar @Inject en una clase Java EE 8?",
            options: [
                "En un atributo (campo), en un constructor o en un método setter/inicializador",
                "Solo en atributos private",
                "Solo en métodos static",
                "Solo encima de la declaración de la clase"
            ],
            correct: 0,
            explanation: "CDI soporta inyección por campo, por constructor (recomendado para pruebas) y por método."
        },
        {
            id: "q65",
            domain: "cdi",
            question: "¿Qué diferencia clave tiene @Stateless frente a un bean CDI @ApplicationScoped?",
            options: [
                "@Stateless ofrece transacciones JTA automáticas y pool de instancias por el contenedor EJB; @ApplicationScoped es una sola instancia compartida sin transacción automática",
                "@Stateless no se puede inyectar con @Inject",
                "@ApplicationScoped siempre abre una transacción JPA",
                "Son exactamente lo mismo"
            ],
            correct: 0,
            explanation: "Por eso en EX183 los servicios/DAOs que usan EntityManager suelen anotarse con @Stateless e inyectarse con @Inject."
        },
        {
            id: "q66",
            domain: "cdi",
            question: "¿Qué archivo debes colocar en WEB-INF/ para asegurar que CDI descubra todos los beans del WAR?",
            options: [
                "WEB-INF/beans.xml (con bean-discovery-mode=\"all\")",
                "META-INF/cdi.properties",
                "WEB-INF/inject.xml",
                "src/beans.json"
            ],
            correct: 0,
            explanation: "WEB-INF/beans.xml habilita CDI y con bean-discovery-mode=\"all\" descubre clases incluso sin anotación de scope."
        },
        {
            id: "q67",
            domain: "cdi",
            question: "¿Cómo creas un productor CDI para poder usar @Inject private Logger log; en cualquier clase?",
            options: [
                "Un método @Produces @Dependent que recibe InjectionPoint y retorna Logger.getLogger(...)",
                "Anotando Logger con @Stateless",
                "Usando @PersistenceContext Logger log;",
                "Agregando @Named(\"logger\")"
            ],
            correct: 0,
            explanation: "@Produces + InjectionPoint permite a CDI construir el Logger con el nombre exacto de la clase que lo solicita."
        },
        {
            id: "q68",
            domain: "cdi",
            question: "¿Qué scope CDI crea una instancia nueva para cada petición HTTP y la destruye al terminar la respuesta?",
            options: [
                "@RequestScoped",
                "@ApplicationScoped",
                "@SessionScoped",
                "@Stateless"
            ],
            correct: 0,
            explanation: "@RequestScoped vive exactamente lo que dura una petición HTTP."
        },
        {
            id: "q69",
            domain: "cdi",
            question: "¿Cuándo se ejecuta un método anotado con @PostConstruct en un bean CDI o EJB @Stateless?",
            options: [
                "Justo después de crear la instancia y completar todas las inyecciones @Inject",
                "Antes de ejecutar el constructor",
                "Al apagar el servidor",
                "Cada vez que se llama un getter"
            ],
            correct: 0,
            explanation: "En @PostConstruct ya puedes usar todos los campos @Inject porque el contenedor ya los inyectó."
        },
        {
            id: "q70",
            domain: "cdi",
            question: "Si tienes dos implementaciones de una misma interfaz y quieres inyectar una específica con @Inject, ¿qué creas?",
            options: [
                "Una anotación personalizada marcada con @Qualifier y @Retention(RetentionPolicy.RUNTIME)",
                "Un archivo persistence.xml",
                "Un @PathParam",
                "Un @DecimalMax"
            ],
            correct: 0,
            explanation: "Un @Qualifier personalizado desambigua qué implementación concreta debe inyectar CDI."
        }
    ]
};
