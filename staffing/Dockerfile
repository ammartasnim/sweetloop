# ---- build ----
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy Maven wrapper/config and pom first to cache dependencies.
COPY pom.xml mvnw mvnw.cmd ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -q -DskipTests dependency:go-offline

# Copy sources and build the Spring Boot jar.
COPY src ./src
RUN ./mvnw -q -DskipTests package

# ---- run ----
FROM eclipse-temurin:17-jre
WORKDIR /app

COPY --from=build /app/target/*-SNAPSHOT.jar /app/app.jar

EXPOSE 8002

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
