# ==========================================================================
# Multi-stage Dockerfile for FoodLoop Spring Boot 3.x (Java 17)
# ==========================================================================

# Stage 1: Build JAR using Maven + Temurin JDK 17
FROM maven:3.9.9-eclipse-temurin-17 AS builder
WORKDIR /workspace

# Cache dependencies separately for faster rebuilds
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests clean package

# Stage 2: Minimal non-root JRE 17 runtime image
FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app

# Create non-root user and writable upload directory
RUN addgroup -S foodloop && adduser -S foodloop -G foodloop \
    && mkdir -p /app/uploads \
    && chown -R foodloop:foodloop /app

COPY --from=builder --chown=foodloop:foodloop /workspace/target/foodloop-backend-1.0.0.jar app.jar

USER foodloop

EXPOSE 8080

ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0" \
    UPLOAD_DIR="/app/uploads"

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${PORT:-${SERVER_PORT:-8080}}/actuator/health" | grep -q '"status":"UP"' || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
