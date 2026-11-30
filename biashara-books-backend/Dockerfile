# ─── Stage 1: build ──────────────────────────────────────────────────────────
FROM eclipse-temurin:17-jdk AS build

WORKDIR /workspace

# Resolve dependencies first so they are cached between source changes
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline

COPY src src
RUN ./mvnw -B -DskipTests package

# ─── Stage 2: runtime ────────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre

WORKDIR /app

RUN groupadd --system --gid 1001 spring && \
    useradd --system --uid 1001 --gid spring spring && \
    mkdir -p /app/uploads/photos && \
    chown -R spring:spring /app

COPY --from=build --chown=spring:spring /workspace/target/*.jar app.jar

USER spring

EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
