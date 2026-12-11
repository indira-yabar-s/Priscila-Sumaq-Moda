# ---- 1) Compilar con Maven ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

# ---- 2) Imagen liviana solo con Java para correr ----
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# Railway da poca RAM en el plan Hobby: limitamos la memoria de Java
ENV JAVA_OPTS="-Xmx384m -XX:+UseSerialGC"
CMD ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
