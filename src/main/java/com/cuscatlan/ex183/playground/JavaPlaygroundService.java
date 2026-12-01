package com.cuscatlan.ex183.playground;

import com.cuscatlan.ex183.study.StudyProgressStore;
import java.io.File;
import java.io.IOException;
import java.lang.annotation.Annotation;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.logging.Logger;
import javax.annotation.PostConstruct;
import javax.annotation.security.DeclareRoles;
import javax.annotation.security.DenyAll;
import javax.annotation.security.PermitAll;
import javax.annotation.security.RolesAllowed;
import javax.ws.rs.GET;
import javax.ws.rs.PathParam;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import javax.ejb.ActivationConfigProperty;
import javax.ejb.MessageDriven;
import javax.enterprise.context.ApplicationScoped;
import javax.enterprise.context.Dependent;
import javax.enterprise.inject.Produces;
import javax.enterprise.inject.spi.InjectionPoint;
import javax.inject.Inject;
import javax.jms.Message;
import javax.jms.MessageListener;
import javax.jms.TextMessage;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.NamedQuery;
import javax.persistence.OneToMany;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;
import javax.validation.Valid;
import javax.validation.constraints.DecimalMax;
import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.Digits;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Past;
import javax.validation.constraints.Pattern;
import javax.validation.constraints.Size;

/**
 * Compilador y verificador Java 8 / Java EE 8 en vivo usando javax.tools.JavaCompiler (javac).
 * Permite escribir código real en el navegador, compilarlo en el servidor y ejecutar pruebas unitarias.
 */
@ApplicationScoped
public class JavaPlaygroundService {

    @Inject
    private StudyProgressStore studyStore;

    private final Map<String, PlaygroundLab> labs = new LinkedHashMap<>();

    private static final List<String> BLOCKED_TOKENS = Arrays.asList(
            "Runtime.getRuntime", "ProcessBuilder", "System.exit",
            "java.io.File", "java.nio.file", "java.net.Socket", "java.net.ServerSocket",
            "Class.forName", "javax.script"
    );

    @PostConstruct
    public void init() {
        labs.put("lab-jpa-employee", new PlaygroundLab(
                "lab-jpa-employee",
                "jpa-mapping",
                "JPA Mapping",
                "🏝️",
                "Lab 1: Entidad Employee (Dueña de relación + Enum)",
                "Completa los TODOs para convertir EmployeeLab en una entidad JPA válida, dueña de la llave foránea department_id y con Enum en texto.",
                "EmployeeLab",
                "import javax.persistence.*;\n\n"
                + "// TODO 1: Marca esta clase como entidad JPA (@Entity)\n"
                + "public class EmployeeLab {\n\n"
                + "    public enum EmployeeType { FULL_TIME, PART_TIME }\n\n"
                + "    // TODO 2: Marca id como clave primaria (@Id) con @GeneratedValue(strategy = GenerationType.IDENTITY)\n"
                + "    private Long id;\n\n"
                + "    // TODO 3: Marca department como lado dueño (@ManyToOne) con @JoinColumn(name = \"department_id\")\n"
                + "    private Object department;\n\n"
                + "    // TODO 4: Guarda el enum como TEXTO con @Enumerated(EnumType.STRING)\n"
                + "    private EmployeeType employeeType;\n\n"
                + "    // TODO 5: Agrega el constructor vacío obligatorio de JPA\n"
                + "}\n",
                "import javax.persistence.*;\n\n"
                + "@Entity\n"
                + "public class EmployeeLab {\n\n"
                + "    public enum EmployeeType { FULL_TIME, PART_TIME }\n\n"
                + "    @Id\n"
                + "    @GeneratedValue(strategy = GenerationType.IDENTITY)\n"
                + "    private Long id;\n\n"
                + "    @ManyToOne(fetch = FetchType.LAZY)\n"
                + "    @JoinColumn(name = \"department_id\")\n"
                + "    private Object department;\n\n"
                + "    @Enumerated(EnumType.STRING)\n"
                + "    private EmployeeType employeeType;\n\n"
                + "    public EmployeeLab() {}\n"
                + "}\n",
                Arrays.asList(
                        "Agregar @Entity en la clase",
                        "Agregar @Id y @GeneratedValue en id",
                        "Agregar @ManyToOne y @JoinColumn(name = \"department_id\") en department",
                        "Agregar @Enumerated(EnumType.STRING) en employeeType",
                        "Asegurar constructor sin argumentos"
                ),
                "Recuerda: @ManyToOne es el dueño de la llave (@JoinColumn) y los Enums siempre van con EnumType.STRING."
        ));

        labs.put("lab-jpa-department", new PlaygroundLab(
                "lab-jpa-department",
                "jpa-mapping",
                "JPA Mapping",
                "🏝️",
                "Lab 2: Entidad Department (Lado Inverso sin tabla extra)",
                "Configura el lado @OneToMany bidireccional usando mappedBy para evitar crear una tabla intermedia.",
                "DepartmentLab",
                "import java.util.*;\n"
                + "import javax.persistence.*;\n\n"
                + "// TODO 1: Anota la clase con @Entity\n"
                + "public class DepartmentLab {\n\n"
                + "    @Id\n"
                + "    private Long id;\n\n"
                + "    // TODO 2: Anota employees con @OneToMany(mappedBy = \"department\", cascade = CascadeType.ALL)\n"
                + "    // ¡OJO! NO pongas @JoinColumn aquí\n"
                + "    private List<Object> employees = new ArrayList<>();\n\n"
                + "    public DepartmentLab() {}\n"
                + "}\n",
                "import java.util.*;\n"
                + "import javax.persistence.*;\n\n"
                + "@Entity\n"
                + "public class DepartmentLab {\n\n"
                + "    @Id\n"
                + "    private Long id;\n\n"
                + "    @OneToMany(mappedBy = \"department\", cascade = CascadeType.ALL)\n"
                + "    private List<Object> employees = new ArrayList<>();\n\n"
                + "    public DepartmentLab() {}\n"
                + "}\n",
                Arrays.asList(
                        "Agregar @Entity en la clase",
                        "Agregar @OneToMany(mappedBy = \"department\") en employees",
                        "NO mezclar @JoinColumn en el lado inverso"
                ),
                "En el examen EX183, poner @JoinColumn en @OneToMany o equivocarse en mappedBy cuesta todo el puntaje de JPA Mapping."
        ));

        labs.put("lab-jpa-query", new PlaygroundLab(
                "lab-jpa-query",
                "jpa-query",
                "JPA Query",
                "🔎",
                "Lab 3: NamedQuery con JOIN FETCH + Paginación",
                "Define una @NamedQuery que evite LazyInitializationException y programa el cálculo de offset para setFirstResult().",
                "EmployeeQueryLab",
                "import javax.persistence.*;\n\n"
                + "// TODO 1: Agrega @NamedQuery con name = \"Employee.findAllWithDept\"\n"
                + "// y query = \"SELECT e FROM Employee e JOIN FETCH e.department\"\n"
                + "public class EmployeeQueryLab {\n\n"
                + "    // TODO 2: Devuelve el offset correcto para query.setFirstResult(...)\n"
                + "    // Ejemplo: página 1, tamaño 10 -> 0 | página 2, tamaño 10 -> 10\n"
                + "    public int calculateFirstResult(int page, int pageSize) {\n"
                + "        return -1;\n"
                + "    }\n"
                + "}\n",
                "import javax.persistence.*;\n\n"
                + "@NamedQuery(\n"
                + "    name = \"Employee.findAllWithDept\",\n"
                + "    query = \"SELECT e FROM Employee e JOIN FETCH e.department\"\n"
                + ")\n"
                + "public class EmployeeQueryLab {\n\n"
                + "    public int calculateFirstResult(int page, int pageSize) {\n"
                + "        return (page - 1) * pageSize;\n"
                + "    }\n"
                + "}\n",
                Arrays.asList(
                        "Anotar con @NamedQuery(name = \"Employee.findAllWithDept\", query = \"... JOIN FETCH e.department\")",
                        "Implementar calculateFirstResult(page, pageSize) retornando (page - 1) * pageSize"
                ),
                "JOIN FETCH resuelve el problema N+1 y LazyInitializationException en una sola línea JPQL."
        ));

        labs.put("lab-cdi-logger", new PlaygroundLab(
                "lab-cdi-logger",
                "cdi",
                "Contexts & Dependency Injection",
                "🪄",
                "Lab 4: CDI Producer de Logger con InjectionPoint",
                "Programa el famoso productor CDI del EX183 y pruébalo en vivo con un InjectionPoint simulado.",
                "LoggerProducerLab",
                "import java.util.logging.Logger;\n"
                + "import javax.enterprise.context.Dependent;\n"
                + "import javax.enterprise.inject.Produces;\n"
                + "import javax.enterprise.inject.spi.InjectionPoint;\n\n"
                + "public class LoggerProducerLab {\n\n"
                + "    // TODO 1: Agrega @Produces y @Dependent\n"
                + "    // TODO 2: Devuelve Logger.getLogger(ip.getMember().getDeclaringClass().getName())\n"
                + "    public Logger produceLogger(InjectionPoint ip) {\n"
                + "        return null;\n"
                + "    }\n"
                + "}\n",
                "import java.util.logging.Logger;\n"
                + "import javax.enterprise.context.Dependent;\n"
                + "import javax.enterprise.inject.Produces;\n"
                + "import javax.enterprise.inject.spi.InjectionPoint;\n\n"
                + "public class LoggerProducerLab {\n\n"
                + "    @Produces\n"
                + "    @Dependent\n"
                + "    public Logger produceLogger(InjectionPoint ip) {\n"
                + "        return Logger.getLogger(ip.getMember().getDeclaringClass().getName());\n"
                + "    }\n"
                + "}\n",
                Arrays.asList(
                        "Anotar produceLogger con @Produces y @Dependent",
                        "Usar ip.getMember().getDeclaringClass().getName() para crear el Logger"
                ),
                "Sin este productor, @Inject Logger log; hace fallar el despliegue en JBoss/WildFly."
        ));

        labs.put("lab-jms-mdb", new PlaygroundLab(
                "lab-jms-mdb",
                "messaging",
                "Messaging (JMS 2.0)",
                "📬",
                "Lab 5: Message-Driven Bean (MDB) que lee TextMessage",
                "Crea un MDB válido que escuche java:/jms/queue/TestQueue y guarde el texto recibido en lastReceived.",
                "OrderReceiverMDBLab",
                "import javax.ejb.*;\n"
                + "import javax.jms.*;\n\n"
                + "// TODO 1: Agrega @MessageDriven con activationConfig para destinationLookup = \"java:/jms/queue/TestQueue\"\n"
                + "// TODO 2: Haz que la clase implemente MessageListener\n"
                + "public class OrderReceiverMDBLab {\n\n"
                + "    public String lastReceived;\n\n"
                + "    // TODO 3: Implementa onMessage(Message message) leyendo ((TextMessage) message).getText()\n"
                + "    public void onMessage(Message message) {\n"
                + "        try {\n"
                + "            // Escribe tu código aquí\n"
                + "        } catch (JMSException e) {\n"
                + "            throw new RuntimeException(e);\n"
                + "        }\n"
                + "    }\n"
                + "}\n",
                "import javax.ejb.*;\n"
                + "import javax.jms.*;\n\n"
                + "@MessageDriven(activationConfig = {\n"
                + "    @ActivationConfigProperty(propertyName = \"destinationLookup\", propertyValue = \"java:/jms/queue/TestQueue\"),\n"
                + "    @ActivationConfigProperty(propertyName = \"destinationType\", propertyValue = \"javax.jms.Queue\")\n"
                + "})\n"
                + "public class OrderReceiverMDBLab implements MessageListener {\n\n"
                + "    public String lastReceived;\n\n"
                + "    @Override\n"
                + "    public void onMessage(Message message) {\n"
                + "        try {\n"
                + "            if (message instanceof TextMessage) {\n"
                + "                this.lastReceived = ((TextMessage) message).getText();\n"
                + "            }\n"
                + "        } catch (JMSException e) {\n"
                + "            throw new RuntimeException(e);\n"
                + "        }\n"
                + "    }\n"
                + "}\n",
                Arrays.asList(
                        "Anotar con @MessageDriven y destinationLookup",
                        "Implementar javax.jms.MessageListener",
                        "Extraer texto de TextMessage y guardarlo en lastReceived"
                ),
                "Un MDB siempre necesita @MessageDriven + destinationLookup + implements MessageListener."
        ));

        labs.put("lab-validation-security", new PlaygroundLab(
                "lab-validation-security",
                "bean-validation",
                "Bean Validation",
                "✅",
                "Lab 6: Bean Validation EX183 (@Size, @DecimalMin/Max, @Digits, @Pattern, @Past)",
                "Aplica exactamente las anotaciones de Bean Validation y precisión JPA que evalúa el examen EX183.",
                "EmployeeValidatorLab",
                "import java.math.BigDecimal;\n"
                + "import java.time.LocalDate;\n"
                + "import javax.persistence.Column;\n"
                + "import javax.validation.constraints.*;\n\n"
                + "public class EmployeeValidatorLab {\n\n"
                + "    // TODO 1: Agrega @NotNull y @Size(min = 0, max = 120)\n"
                + "    private String descripcion;\n\n"
                + "    // TODO 2: Agrega @DecimalMin(\"-999.99\"), @DecimalMax(\"999.99\"),\n"
                + "    // @Digits(integer = 5, fraction = 2) y @Column(precision = 5, scale = 2)\n"
                + "    private BigDecimal monto;\n\n"
                + "    // TODO 3: Agrega @Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")\n"
                + "    private String telefono;\n\n"
                + "    // TODO 4: Agrega @Past(message = \"Solo acepta fechas pasadas\")\n"
                + "    private LocalDate fechaNacimiento;\n"
                + "}\n",
                "import java.math.BigDecimal;\n"
                + "import java.time.LocalDate;\n"
                + "import javax.persistence.Column;\n"
                + "import javax.validation.constraints.*;\n\n"
                + "public class EmployeeValidatorLab {\n\n"
                + "    @NotNull\n"
                + "    @Size(min = 0, max = 120)\n"
                + "    private String descripcion;\n\n"
                + "    @DecimalMin(\"-999.99\")\n"
                + "    @DecimalMax(\"999.99\")\n"
                + "    @Digits(integer = 5, fraction = 2)\n"
                + "    @Column(precision = 5, scale = 2)\n"
                + "    private BigDecimal monto;\n\n"
                + "    @Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")\n"
                + "    private String telefono;\n\n"
                + "    @Past(message = \"Solo acepta fechas pasadas\")\n"
                + "    private LocalDate fechaNacimiento;\n"
                + "}\n",
                Arrays.asList(
                        "Anotar descripcion con @NotNull y @Size(min = 0, max = 120)",
                        "Anotar monto con @DecimalMin(\"-999.99\"), @DecimalMax(\"999.99\"), @Digits(integer = 5, fraction = 2) y @Column(precision = 5, scale = 2)",
                        "Anotar telefono con @Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")",
                        "Anotar fechaNacimiento con @Past(message = \"Solo acepta fechas pasadas\")"
                ),
                "En Java los escapes de regex llevan doble barra (\\\\d{3}-\\\\d{4}) y @DecimalMin/@DecimalMax llevan comillas."
        ));

        labs.put("lab-rest-jaxrs", new PlaygroundLab(
                "lab-rest-jaxrs",
                "rest",
                "REST Services (JAX-RS)",
                "🌐",
                "Lab 7: Endpoint REST JAX-RS con JSON/XML, @PathParam y @QueryParam",
                "Construye un recurso JAX-RS que retorne JSON y XML usando @GET, @Path, @PathParam y @QueryParam.",
                "EmployeeRestLab",
                "import javax.ws.rs.*;\n"
                + "import javax.ws.rs.core.*;\n\n"
                + "// TODO 1: Anota la clase con @Path(\"/employees\") y @Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})\n"
                + "public class EmployeeRestLab {\n\n"
                + "    // TODO 2: Anota este método con @GET y @Path(\"/{id}\")\n"
                + "    // TODO 3: Usa @PathParam(\"id\") en id y @QueryParam(\"active\") en active\n"
                + "    // TODO 4: Devuelve Response.ok(\"emp:\" + id + \":\" + active).build()\n"
                + "    public Response findOne(Long id, boolean active) {\n"
                + "        return null;\n"
                + "    }\n"
                + "}\n",
                "import javax.ws.rs.*;\n"
                + "import javax.ws.rs.core.*;\n\n"
                + "@Path(\"/employees\")\n"
                + "@Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})\n"
                + "public class EmployeeRestLab {\n\n"
                + "    @GET\n"
                + "    @Path(\"/{id}\")\n"
                + "    public Response findOne(@PathParam(\"id\") Long id, @QueryParam(\"active\") boolean active) {\n"
                + "        return Response.ok(\"emp:\" + id + \":\" + active).build();\n"
                + "    }\n"
                + "}\n",
                Arrays.asList(
                        "Agregar @Path(\"/employees\") y @Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})",
                        "Agregar @GET y @Path(\"/{id}\") en findOne",
                        "Anotar parámetros con @PathParam(\"id\") y @QueryParam(\"active\")",
                        "Devolver Response.ok(\"emp:\" + id + \":\" + active).build()"
                ),
                "Para retornar XML y JSON en el mismo endpoint usa @Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})."
        ));

        labs.put("lab-security-roles", new PlaygroundLab(
                "lab-security-roles",
                "security",
                "Security (Java EE)",
                "🛡️",
                "Lab 8: Seguridad (@DeclareRoles ADMIN/USER/SUPERVISOR, @RolesAllowed, @PermitAll, @DenyAll)",
                "Aplica las 4 anotaciones exactas de seguridad Java EE del examen EX183.",
                "AdminSecurityLab",
                "import javax.annotation.security.*;\n\n"
                + "// TODO 1: Declara los roles con @DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"})\n"
                + "public class AdminSecurityLab {\n\n"
                + "    // TODO 2: Permite solo a \"ADMIN\" con @RolesAllowed({\"ADMIN\"})\n"
                + "    public String resetSystem() {\n"
                + "        return \"reset-ok\";\n"
                + "    }\n\n"
                + "    // TODO 3: Permite acceso a todos con @PermitAll\n"
                + "    public String health() {\n"
                + "        return \"UP\";\n"
                + "    }\n\n"
                + "    // TODO 4: Bloquea el acceso para todos con @DenyAll\n"
                + "    public String secretBackdoor() {\n"
                + "        return \"blocked\";\n"
                + "    }\n"
                + "}\n",
                "import javax.annotation.security.*;\n\n"
                + "@DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"})\n"
                + "public class AdminSecurityLab {\n\n"
                + "    @RolesAllowed({\"ADMIN\"})\n"
                + "    public String resetSystem() {\n"
                + "        return \"reset-ok\";\n"
                + "    }\n\n"
                + "    @PermitAll\n"
                + "    public String health() {\n"
                + "        return \"UP\";\n"
                + "    }\n\n"
                + "    @DenyAll\n"
                + "    public String secretBackdoor() {\n"
                + "        return \"blocked\";\n"
                + "    }\n"
                + "}\n",
                Arrays.asList(
                        "Agregar @DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"}) en la clase",
                        "Agregar @RolesAllowed({\"ADMIN\"}) en resetSystem()",
                        "Agregar @PermitAll en health()",
                        "Agregar @DenyAll en secretBackdoor()"
                ),
                "@DeclareRoles declara ADMIN/USER/SUPERVISOR, @RolesAllowed restringe, @PermitAll abre y @DenyAll bloquea."
        ));
    }

    public List<PlaygroundLab> getLabs() {
        return new ArrayList<>(labs.values());
    }

    public Map<String, Object> compileAndVerify(String labId, String sourceCode, String username) {
        Map<String, Object> response = new LinkedHashMap<>();
        PlaygroundLab lab = labs.get(labId);
        if (lab == null) {
            response.put("compiled", false);
            response.put("passed", false);
            response.put("compilerErrors", Collections.singletonList("Laboratorio no encontrado: " + labId));
            return response;
        }
        if (sourceCode == null || sourceCode.trim().isEmpty()) {
            response.put("compiled", false);
            response.put("passed", false);
            response.put("compilerErrors", Collections.singletonList("Escribe código Java antes de compilar."));
            return response;
        }

        for (String blocked : BLOCKED_TOKENS) {
            if (sourceCode.contains(blocked)) {
                response.put("compiled", false);
                response.put("passed", false);
                response.put("compilerErrors", Collections.singletonList("Por seguridad del servidor no se permite usar: " + blocked));
                return response;
            }
        }

        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) {
            response.put("compiled", false);
            response.put("passed", false);
            response.put("compilerErrors", Collections.singletonList("No se encontró javac (JDK) en este servidor."));
            return response;
        }

        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("ex183-lab-");
            Path javaFile = tempDir.resolve(lab.getClassName() + ".java");
            Files.write(javaFile, sourceCode.getBytes(StandardCharsets.UTF_8));

            DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
            StandardJavaFileManager fileManager = compiler.getStandardFileManager(diagnostics, Locale.getDefault(), StandardCharsets.UTF_8);

            List<String> options = new ArrayList<>();
            options.add("-d");
            options.add(tempDir.toAbsolutePath().toString());
            String cp = resolveJavaEeClasspath(tempDir);
            if (!cp.isEmpty()) {
                options.add("-classpath");
                options.add(cp);
            }

            Iterable<? extends JavaFileObject> units = fileManager.getJavaFileObjectsFromFiles(Collections.singletonList(javaFile.toFile()));
            Boolean success = compiler.getTask(null, fileManager, diagnostics, options, null, units).call();
            fileManager.close();

            List<String> compilerErrors = new ArrayList<>();
            for (Diagnostic<? extends JavaFileObject> d : diagnostics.getDiagnostics()) {
                if (d.getKind() == Diagnostic.Kind.ERROR) {
                    compilerErrors.add("Línea " + d.getLineNumber() + ": " + d.getMessage(Locale.getDefault()));
                }
            }

            if (!Boolean.TRUE.equals(success)) {
                response.put("compiled", false);
                response.put("passed", false);
                response.put("compilerErrors", compilerErrors);
                response.put("checks", Collections.emptyList());
                return response;
            }

            // Cargar la clase compilada con el classloader de la app Java EE 8
            List<Map<String, Object>> checks = new ArrayList<>();
            checks.add(check(true, "Compilación real con javac (Java EE 8) exitosa"));

            URLClassLoader loader = new URLClassLoader(
                    new URL[]{tempDir.toUri().toURL()},
                    Thread.currentThread().getContextClassLoader()
            );
            try {
                Class<?> clazz = loader.loadClass(lab.getClassName());
                runLabChecks(lab.getId(), clazz, checks);
            } finally {
                loader.close();
            }

            boolean allPassed = true;
            for (Map<String, Object> c : checks) {
                if (!Boolean.TRUE.equals(c.get("ok"))) {
                    allPassed = false;
                    break;
                }
            }

            if (allPassed && studyStore != null) {
                studyStore.recordAnswer(username, lab.getDomainId(), true, 50, null);
            }

            response.put("compiled", true);
            response.put("passed", allPassed);
            response.put("compilerErrors", Collections.emptyList());
            response.put("checks", checks);
            response.put("xpAwarded", allPassed ? 50 : 0);
            return response;

        } catch (Exception e) {
            response.put("compiled", false);
            response.put("passed", false);
            response.put("compilerErrors", Collections.singletonList("Error al ejecutar prueba: " + e.getMessage()));
            return response;
        } finally {
            deleteRecursively(tempDir);
        }
    }

    private void runLabChecks(String labId, Class<?> clazz, List<Map<String, Object>> checks) throws Exception {
        if ("lab-jpa-employee".equals(labId)) {
            checks.add(check(clazz.isAnnotationPresent(Entity.class), "La clase tiene @Entity"));

            boolean hasNoArg = false;
            try {
                Constructor<?> ctor = clazz.getDeclaredConstructor();
                ctor.setAccessible(true);
                ctor.newInstance();
                hasNoArg = true;
            } catch (Exception ignored) { }
            checks.add(check(hasNoArg, "Tiene constructor vacío y se puede instanciar"));

            Field idField = findField(clazz, "id");
            boolean idOk = idField != null
                    && idField.isAnnotationPresent(Id.class)
                    && idField.isAnnotationPresent(GeneratedValue.class);
            checks.add(check(idOk, "El campo 'id' tiene @Id y @GeneratedValue"));

            Field deptField = findField(clazz, "department");
            boolean deptOk = deptField != null
                    && deptField.isAnnotationPresent(ManyToOne.class)
                    && deptField.isAnnotationPresent(JoinColumn.class)
                    && "department_id".equals(deptField.getAnnotation(JoinColumn.class).name());
            checks.add(check(deptOk, "El campo 'department' tiene @ManyToOne y @JoinColumn(name = \"department_id\")"));

            Field typeField = findField(clazz, "employeeType");
            boolean enumOk = typeField != null
                    && typeField.isAnnotationPresent(Enumerated.class)
                    && typeField.getAnnotation(Enumerated.class).value() == EnumType.STRING;
            checks.add(check(enumOk, "El campo 'employeeType' usa @Enumerated(EnumType.STRING)"));

        } else if ("lab-jpa-department".equals(labId)) {
            checks.add(check(clazz.isAnnotationPresent(Entity.class), "La clase tiene @Entity"));

            Field empField = findField(clazz, "employees");
            boolean oneToManyOk = empField != null
                    && empField.isAnnotationPresent(OneToMany.class)
                    && "department".equals(empField.getAnnotation(OneToMany.class).mappedBy());
            checks.add(check(oneToManyOk, "El campo 'employees' tiene @OneToMany(mappedBy = \"department\")"));

            boolean noJoinCol = empField != null && !empField.isAnnotationPresent(JoinColumn.class);
            checks.add(check(noJoinCol, "Correcto: NO tiene @JoinColumn en el lado inverso @OneToMany"));

        } else if ("lab-jpa-query".equals(labId)) {
            NamedQuery nq = clazz.getAnnotation(NamedQuery.class);
            boolean nameOk = nq != null && "Employee.findAllWithDept".equals(nq.name());
            checks.add(check(nameOk, "Tiene @NamedQuery(name = \"Employee.findAllWithDept\")"));

            boolean fetchOk = nq != null
                    && nq.query().toUpperCase(Locale.ROOT).contains("JOIN FETCH")
                    && nq.query().contains("e.department");
            checks.add(check(fetchOk, "La consulta JPQL usa JOIN FETCH e.department"));

            Object instance = clazz.getDeclaredConstructor().newInstance();
            Method m = clazz.getMethod("calculateFirstResult", int.class, int.class);
            int r1 = (Integer) m.invoke(instance, 1, 10);
            int r2 = (Integer) m.invoke(instance, 2, 10);
            int r3 = (Integer) m.invoke(instance, 3, 5);
            checks.add(check(r1 == 0 && r2 == 10 && r3 == 10,
                    "Prueba en ejecución: calculateFirstResult(1,10)=" + r1 + ", (2,10)=" + r2 + ", (3,5)=" + r3));

        } else if ("lab-cdi-logger".equals(labId)) {
            Method m = clazz.getMethod("produceLogger", InjectionPoint.class);
            checks.add(check(m.isAnnotationPresent(Produces.class), "El método produceLogger tiene @Produces"));
            checks.add(check(m.isAnnotationPresent(Dependent.class), "El método produceLogger tiene @Dependent"));

            final Field sampleField = String.class.getDeclaredFields()[0];
            InjectionPoint mockIp = (InjectionPoint) Proxy.newProxyInstance(
                    InjectionPoint.class.getClassLoader(),
                    new Class<?>[]{InjectionPoint.class},
                    new InvocationHandler() {
                        @Override
                        public Object invoke(Object proxy, Method method, Object[] args) {
                            if ("getMember".equals(method.getName())) {
                                return sampleField;
                            }
                            return null;
                        }
                    }
            );
            Object instance = clazz.getDeclaredConstructor().newInstance();
            Logger produced = (Logger) m.invoke(instance, mockIp);
            boolean runtimeOk = produced != null && "java.lang.String".equals(produced.getName());
            checks.add(check(runtimeOk, "Prueba en ejecución con InjectionPoint devolvió Logger: " + (produced != null ? produced.getName() : "null")));

        } else if ("lab-jms-mdb".equals(labId)) {
            MessageDriven md = clazz.getAnnotation(MessageDriven.class);
            boolean hasLookup = false;
            if (md != null) {
                for (ActivationConfigProperty p : md.activationConfig()) {
                    if ("destinationLookup".equals(p.propertyName()) && p.propertyValue().contains("TestQueue")) {
                        hasLookup = true;
                    }
                }
            }
            checks.add(check(md != null && hasLookup, "Tiene @MessageDriven con destinationLookup hacia TestQueue"));
            checks.add(check(MessageListener.class.isAssignableFrom(clazz), "Implementa javax.jms.MessageListener"));

            Object instance = clazz.getDeclaredConstructor().newInstance();
            TextMessage mockMsg = (TextMessage) Proxy.newProxyInstance(
                    TextMessage.class.getClassLoader(),
                    new Class<?>[]{TextMessage.class},
                    new InvocationHandler() {
                        @Override
                        public Object invoke(Object proxy, Method method, Object[] args) {
                            if ("getText".equals(method.getName())) {
                                return "Hola EX183";
                            }
                            return null;
                        }
                    }
            );
            Method onMessage = clazz.getMethod("onMessage", Message.class);
            onMessage.invoke(instance, mockMsg);
            Field lastField = findField(clazz, "lastReceived");
            Object val = lastField != null ? lastField.get(instance) : null;
            checks.add(check("Hola EX183".equals(val), "Prueba en ejecución: onMessage() guardó lastReceived = \"" + val + "\""));

        } else if ("lab-validation-security".equals(labId)) {
            Field descF = findField(clazz, "descripcion");
            Size sz = descF != null ? descF.getAnnotation(Size.class) : null;
            checks.add(check(descF != null && descF.isAnnotationPresent(NotNull.class)
                    && sz != null && sz.min() == 0 && sz.max() == 120,
                    "El campo 'descripcion' tiene @NotNull y @Size(min = 0, max = 120)"));

            Field montoF = findField(clazz, "monto");
            DecimalMin dmin = montoF != null ? montoF.getAnnotation(DecimalMin.class) : null;
            DecimalMax dmax = montoF != null ? montoF.getAnnotation(DecimalMax.class) : null;
            Digits dig = montoF != null ? montoF.getAnnotation(Digits.class) : null;
            Column col = montoF != null ? montoF.getAnnotation(Column.class) : null;
            checks.add(check(dmin != null && "-999.99".equals(dmin.value())
                    && dmax != null && "999.99".equals(dmax.value()),
                    "El campo 'monto' tiene @DecimalMin(\"-999.99\") y @DecimalMax(\"999.99\")"));
            checks.add(check(dig != null && dig.integer() == 5 && dig.fraction() == 2
                    && col != null && col.precision() == 5 && col.scale() == 2,
                    "El campo 'monto' tiene @Digits(integer = 5, fraction = 2) y @Column(precision = 5, scale = 2)"));

            Field telF = findField(clazz, "telefono");
            Pattern pat = telF != null ? telF.getAnnotation(Pattern.class) : null;
            checks.add(check(pat != null && "\\d{3}-\\d{4}".equals(pat.regexp()),
                    "El campo 'telefono' tiene @Pattern(regexp = \"\\\\d{3}-\\\\d{4}\")"));

            Field fechaF = findField(clazz, "fechaNacimiento");
            Past past = fechaF != null ? fechaF.getAnnotation(Past.class) : null;
            checks.add(check(past != null && past.message().toLowerCase(Locale.ROOT).contains("pasadas"),
                    "El campo 'fechaNacimiento' tiene @Past(message = \"Solo acepta fechas pasadas\")"));

        } else if ("lab-rest-jaxrs".equals(labId)) {
            javax.ws.rs.Path classPath = clazz.getAnnotation(javax.ws.rs.Path.class);
            checks.add(check(classPath != null && "/employees".equals(classPath.value()),
                    "La clase tiene @Path(\"/employees\")"));

            javax.ws.rs.Produces prod = clazz.getAnnotation(javax.ws.rs.Produces.class);
            boolean prodOk = prod != null
                    && Arrays.asList(prod.value()).contains(MediaType.APPLICATION_JSON)
                    && Arrays.asList(prod.value()).contains(MediaType.APPLICATION_XML);
            checks.add(check(prodOk, "La clase tiene @Produces({MediaType.APPLICATION_JSON, MediaType.APPLICATION_XML})"));

            Method m = clazz.getMethod("findOne", Long.class, boolean.class);
            javax.ws.rs.Path mPath = m.getAnnotation(javax.ws.rs.Path.class);
            checks.add(check(m.isAnnotationPresent(GET.class) && mPath != null && mPath.value().contains("{id}"),
                    "El método findOne tiene @GET y @Path(\"/{id}\")"));

            Annotation[][] paramAnns = m.getParameterAnnotations();
            boolean hasPathParam = false;
            boolean hasQueryParam = false;
            for (Annotation a : paramAnns[0]) {
                if (a instanceof PathParam && "id".equals(((PathParam) a).value())) hasPathParam = true;
            }
            for (Annotation a : paramAnns[1]) {
                if (a instanceof QueryParam && "active".equals(((QueryParam) a).value())) hasQueryParam = true;
            }
            checks.add(check(hasPathParam && hasQueryParam,
                    "Los parámetros tienen @PathParam(\"id\") y @QueryParam(\"active\")"));

            Object instance = clazz.getDeclaredConstructor().newInstance();
            Response resp = (Response) m.invoke(instance, 7L, true);
            boolean runOk = resp != null && resp.getStatus() == 200 && "emp:7:true".equals(resp.getEntity());
            checks.add(check(runOk, "Prueba en ejecución devolvió HTTP 200 con cuerpo \"emp:7:true\""));

        } else if ("lab-security-roles".equals(labId)) {
            DeclareRoles dr = clazz.getAnnotation(DeclareRoles.class);
            boolean drOk = dr != null
                    && Arrays.asList(dr.value()).contains("ADMIN")
                    && Arrays.asList(dr.value()).contains("USER")
                    && Arrays.asList(dr.value()).contains("SUPERVISOR");
            checks.add(check(drOk, "La clase tiene @DeclareRoles({\"ADMIN\", \"USER\", \"SUPERVISOR\"})"));

            Method resetM = clazz.getMethod("resetSystem");
            RolesAllowed ra = resetM.getAnnotation(RolesAllowed.class);
            checks.add(check(ra != null && Arrays.asList(ra.value()).contains("ADMIN"),
                    "resetSystem() tiene @RolesAllowed(\"ADMIN\")"));

            Method healthM = clazz.getMethod("health");
            checks.add(check(healthM.isAnnotationPresent(PermitAll.class), "health() tiene @PermitAll"));

            Method denyM = clazz.getMethod("secretBackdoor");
            checks.add(check(denyM.isAnnotationPresent(DenyAll.class), "secretBackdoor() tiene @DenyAll"));
        }
    }

    private Field findField(Class<?> clazz, String name) {
        try {
            Field f = clazz.getDeclaredField(name);
            f.setAccessible(true);
            return f;
        } catch (NoSuchFieldException e) {
            return null;
        }
    }

    private Map<String, Object> check(boolean ok, String label) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("ok", ok);
        map.put("label", label);
        return map;
    }

    private String resolveJavaEeClasspath(Path tempDir) {
        List<String> paths = new ArrayList<>();
        paths.add(tempDir.toAbsolutePath().toString());

        String[] candidates = new String[]{
                "/opt/jboss/wildfly/ex183-libs/javaee-api-8.0.1.jar",
                System.getProperty("user.home") + File.separator + ".m2" + File.separator + "repository"
                        + File.separator + "javax" + File.separator + "javaee-api" + File.separator + "8.0.1"
                        + File.separator + "javaee-api-8.0.1.jar"
        };
        for (String c : candidates) {
            File f = new File(c);
            if (f.exists()) {
                paths.add(f.getAbsolutePath());
            }
        }
        return String.join(File.pathSeparator, paths);
    }

    private void deleteRecursively(Path dir) {
        if (dir == null) return;
        File[] files = dir.toFile().listFiles();
        if (files != null) {
            for (File f : files) {
                if (f.isDirectory()) {
                    deleteRecursively(f.toPath());
                } else {
                    f.delete();
                }
            }
        }
        try {
            Files.deleteIfExists(dir);
        } catch (IOException ignored) { }
    }
}
