# Etapa 1: Compilar el proyecto Java 8 / Java EE 8 con Maven
FROM maven:3.8.8-eclipse-temurin-8 AS builder
WORKDIR /app

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B clean package -DskipTests

# Etapa 2: Servidor de aplicaciones Java EE 8 (WildFly 20 - equivalente open-source a JBoss EAP 7.2)
FROM jboss/wildfly:20.0.1.Final

# Desplegar como ROOT.war para servir directamente en /
COPY --from=builder /app/target/ex183-lab.war /opt/jboss/wildfly/standalone/deployments/ROOT.war
# Copiar javaee-api-8.0.1.jar para que javac compile en vivo el Taller de Código Java EE 8
COPY --from=builder /root/.m2/repository/javax/javaee-api/8.0.1/javaee-api-8.0.1.jar /opt/jboss/wildfly/ex183-libs/javaee-api-8.0.1.jar

ENV JAVA_OPTS="-Xms128m -Xmx512m -XX:MetaspaceSize=96M -XX:MaxMetaspaceSize=256m -Djava.net.preferIPv4Stack=true"

EXPOSE 8080

# Arrancar con standalone-full.xml (habilita JMS ActiveMQ Artemis + JPA ExampleDS + CDI + JAX-RS)
CMD ["/bin/sh", "-c", "/opt/jboss/wildfly/bin/standalone.sh -c standalone-full.xml -b 0.0.0.0 -Djboss.http.port=${PORT:-8080}"]
