# 🐉 Aventura EX183 — Academia Gamificada Java EE 8 (Red Hat EX183)

Aplicación web educativa e interactiva en **Java 8 / Java EE 8** (desplegable en **WildFly 20 / JBoss EAP 7.2** y **Railway** con Docker) diseñada para memorizar y practicar en vivo las anotaciones y patrones del examen **Red Hat Certified Enterprise Application Developer (EX183)**.

- **Demo en vivo (Railway):** https://aventura-ex183-production.up.railway.app/
- **Stack:** Java 8 (`target 1.8`), Java EE 8 (`javax.*`: JPA 2.2, CDI 2.0, EJB 3.2, JMS 2.0, JAX-RS 2.1, Bean Validation 2.0, Security), WildFly 20 (`standalone-full.xml`), HTML5/CSS3/JS Vanilla.

---

## 🎮 Módulos y Juegos Incluidos

1. **🗺️ Mi Mapa EX183 y Semáforo de Preparación**
   - Seguimiento individual de los **7 objetivos oficiales del examen** partiendo desde `0%` (`0/300` → meta aprobatoria `210+/300`):
     - ✅ **Bean Validation** (`@Size`, `@DecimalMin`/`@DecimalMax`, `@Digits`, `@Column(precision, scale)`, `@NotNull`, `@Pattern`, `@Past(message=...)`, `@Valid`)
     - 🏝️ **JPA Mapping** (joins `@JoinColumn`/`@JoinTable`, relaciones bidireccionales, `FetchType.LAZY` vs `EAGER`, `@NamedQueries`, `@Embeddable`/`@Embedded`, `@Enumerated(EnumType.STRING)`)
     - 🔎 **JPA Query** (`JOIN`, `LEFT JOIN`, `JOIN FETCH`, unificar dos tablas en JPQL, `SELECT new DTO(...)`, llenar listas a partir de objetos, paginación)
     - 📬 **Messaging (MDB & JMS 2.0)** (`@MessageDriven`, `@ActivationConfigProperty`, `MessageListener`, `TextMessage`, `@Inject JMSContext`, `@Resource`, `@JMSDestinationDefinition`)
     - 🌐 **REST Services con JAX-RS** (`@ApplicationPath` + `extends Application`, `@GET`/`@POST`/`@PUT`/`@DELETE`, `@PathParam`, `@QueryParam`, `@DefaultValue`, body, JSON y XML con `@XmlRootElement`)
     - 🛡️ **Security (Java EE)** (`@DeclareRoles({"ADMIN", "USER", "SUPERVISOR"})`, `@RolesAllowed`, `@PermitAll`, `@DenyAll`, `@RunAs`, `SecurityContext`)
     - 🪄 **CDI & EJB** (`@Stateless`, `@Inject`, `@PersistenceContext`, `@Produces` + `InjectionPoint`, `@Qualifier`, `WEB-INF/beans.xml`)

2. **🃏 Parejas Mágicas (Memory Match):** 56 pares (8 por tema) para asociar cada anotación con su función.
3. **🧩 Arma el Código:** 20 retos interactivos de completar código Java EE 8 con fichas.
4. **⚡ Caza Trampas:** 70 preguntas prácticas (10 por tema) orientadas a sintaxis y anotaciones reales del examen.
5. **💻 Taller Java EE 8 en Vivo (Compilación real con `javac`):**
   - Editor con **resaltado de sintaxis Java a color** y **números de línea**.
   - **8 mini-proyectos con `// TODO`** que el servidor compila en vivo usando `javax.tools.ToolProvider.getSystemJavaCompiler()` contra `javaee-api-8.0.1.jar`, valida mediante reflexión y ejecuta pruebas unitarias reales:
     1. `EmployeeLab.java` (JPA Mapping dueño + Enum)
     2. `DepartmentLab.java` (JPA Mapping lado inverso `@OneToMany(mappedBy)`)
     3. `EmployeeQueryLab.java` (`@NamedQuery` con `JOIN FETCH` + paginación)
     4. `LoggerProducerLab.java` (CDI `@Produces` + `InjectionPoint`)
     5. `OrderReceiverMDBLab.java` (`@MessageDriven` + `MessageListener`)
     6. `EmployeeValidatorLab.java` (Bean Validation + `@Column(precision, scale)`)
     7. `EmployeeRestLab.java` (JAX-RS JSON/XML + `@PathParam` + `@QueryParam`)
     8. `AdminSecurityLab.java` (`@DeclareRoles`, `@RolesAllowed`, `@PermitAll`, `@DenyAll`)
6. **📬 Lab JMS Mágico & Chatbot Asíncrono:**
   - Envío de mensajes reales a ActiveMQ Artemis (`ChatInboundQueue` → `ChatBotMDB` → `ChatOutboundQueue`) y auditoría en vivo con `@ChatLogger` (`ChatCustomLogger`).
7. **🏆 Simulacro EX183 (`¿Estoy Listo?`):**
   - Evaluación equilibrada de **21 preguntas** (3 por cada objetivo) con puntaje estimado sobre 300 e historial de intentos.
8. **🥇 Ranking y Fallos + Sesiones Multi-Usuario sin Login:**
   - Al entrar en un dispositivo nuevo, solicita un **nombre corto único** (o seleccionar un usuario existente) para continuar desde cualquier PC sin contraseñas.
   - **Límite de 20 usuarios simultáneos:** si se crea un usuario nuevo al llegar a 20/20, el sistema notifica y elimina automáticamente al usuario con menor avance.
   - Tabla de posiciones con puntaje estimado, XP, estrellas, aciertos/fallos, temas débiles y últimos fallos específicos por jugador.

---

## 📂 Estructura del Proyecto

```text
├── Dockerfile                                    # Multi-stage: Maven Java 8 + WildFly 20 (standalone-full.xml)
├── railway.json                                  # Configuración de build y healthcheck para Railway
├── netlify.toml                                  # Configuración estática opcional para Netlify
├── pom.xml                                       # Proyecto Maven WAR (Java 8 / Java EE 8.0.1)
├── deploy.ps1                                    # Script PowerShell para despliegue local en JBoss EAP 7.2
└── src/main/
    ├── resources/META-INF/persistence.xml        # JPA 2.2 configurado con ExampleDS (H2)
    ├── webapp/
    │   ├── WEB-INF/beans.xml                     # CDI habilitado (bean-discovery-mode="all")
    │   ├── WEB-INF/web.xml                       # Welcome file apuntando a juegos.html
    │   ├── juegos.html                           # Interfaz principal de Aventura EX183
    │   ├── index.html                            # Vista dedicada del Chatbot JMS & Custom Logger
    │   └── juegos/
    │       ├── juegos.css                        # Estilos infantiles + resaltado de sintaxis Java
    │       ├── juegos-data.js                    # Banco de 70 preguntas, 56 parejas y 20 retos
    │       └── juegos-app.js                     # Lógica de juegos, taller javac, JMS y ranking
    └── java/com/cuscatlan/ex183/
        ├── cdi/                                  # LoggerProducer (@Produces + InjectionPoint), EntityManagerProducer
        ├── chat/                                 # ChatResource, ChatJmsProducer, ChatBotMDB, ChatCustomLogger (@ChatLogger)
        ├── jms/                                  # QueueDefinitionConfig, MessageSenderService, OrderMessageReceiverMDB
        ├── jpa/                                  # Entidades (Employee, Department, ContactInfo, EmployeeType) y EmployeeRepository
        ├── playground/                           # Compilador javac en vivo (JavaPlaygroundService, PlaygroundResource, PlaygroundLab)
        ├── rest/                                 # RestApplication (@ApplicationPath("/api")) y endpoints de prueba CDI/JMS/JPA
        └── study/                                # Gestión multi-usuario (máx. 20), progreso y ranking (StudyProgressStore, UserStudyProfile, StudyProgressResource)
```

---

## 🌐 Principales Endpoints REST (`/api`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/study/state?user={nombre}` | Estado y puntaje estimado del usuario (o healthcheck sin parámetro) |
| `POST` | `/api/study/users/select` | Crea o carga la sesión de un usuario por nombre corto (aplica límite de 20) |
| `GET` | `/api/study/users/capacity` | Usuarios activos (`X / 20`) y usuario con menor avance |
| `GET` | `/api/study/leaderboard` | Tabla de posiciones y detalle de fallos por usuario |
| `POST` | `/api/study/answer` | Registra acierto o fallo (con detalle) en el perfil del usuario |
| `POST` | `/api/study/exam` | Registra un simulacro EX183 y actualiza dominio por isla |
| `GET` | `/api/playground/labs` | Lista los 8 mini-proyectos Java EE 8 con `// TODO` |
| `POST` | `/api/playground/run` | Compila código Java con `javac` y ejecuta pruebas unitarias en vivo |
| `POST` | `/api/chat/send?user={u}&msg={m}` | Envía mensaje asíncrono a `ChatInboundQueue` (JMS 2.0 + MDB) |
| `GET` | `/api/chat/messages` / `/api/chat/logs` | Historial de conversación y auditoría de `ChatCustomLogger` |
| `GET` | `/api/cdi/test-logger` | Prueba de inyección de `Logger` con `InjectionPoint` |
| `POST` | `/api/jpa/seed` & `GET /api/jpa/employees` | Carga inicial JPA y consulta con `JOIN FETCH` |

---

## 🚀 Cómo Ejecutar Localmente o Desplegar

### Opción 1: Con Docker (WildFly 20 + Java 8 + JMS listo)
```bash
docker build -t academia-ex183 .
docker run -p 8080:8080 academia-ex183
```
Abrir en el navegador: `http://localhost:8080/`

### Opción 2: En JBoss EAP 7.2 local
1. Iniciar JBoss EAP con soporte JMS:
   ```powershell
   C:\CUSCATLAN\jboss-eap-7.2\bin\standalone.bat -c standalone-full.xml
   ```
2. Compilar y desplegar:
   ```powershell
   .\deploy.ps1
   ```
3. Abrir: `http://localhost:8080/ex183-lab/juegos.html`

### Opción 3: Despliegue en Railway
```bash
railway up
```
Railway detecta automáticamente `Dockerfile` y `railway.json` (con healthcheck en `/api/study/state`).
