# Prepare the build environment and download project dependencies.
FROM eclipse-temurin:17-jdk-noble AS build

WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

RUN chmod +x mvnw
RUN ./mvnw -B dependency:go-offline

# Compile and package the application without running tests.
COPY src/ src/
RUN ./mvnw -B -DskipTests package

# Start a new stage with Java 17 JRE to run the application.
FROM eclipse-temurin:17-jre-noble AS runtime

# Set the working directory inside the runtime image.
WORKDIR /app

# Install curl for the container readiness check.
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

# Create a non-root user and group for security.
RUN groupadd --system appgroup \
    && useradd --system --gid appgroup --no-create-home appuser

# Copy the JAR from the build stage, rename it to app.jar,
# and assign ownership to the non-root user.
COPY --from=build --chown=appuser:appgroup /app/target/*.jar app.jar

# Run the application as the non-root user.
USER appuser

# Start the Spring Boot application when the container runs.
ENTRYPOINT ["java", "-jar", "app.jar"]