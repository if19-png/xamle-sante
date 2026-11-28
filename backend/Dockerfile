FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
<<<<<<< HEAD
RUN mvn -q -DskipTests package
=======
# maven.test.skip : ne compile ni n'execute les tests pendant le deploiement
RUN mvn -q -Dmaven.test.skip=true package
>>>>>>> main

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENV JAVA_TOOL_OPTIONS="-Xmx350m"
EXPOSE 8080
<<<<<<< HEAD
CMD ["java", "-jar", "app.jar"]
=======
CMD ["java", "-jar", "app.jar"]
>>>>>>> main
