FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN apk add --no-cache maven && \
    mvn clean package -DskipTests --no-transfer-progress


FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

RUN addgroup -S pwsi && adduser -S pwsi -G pwsi

COPY --from=builder /app/target/*.jar app.jar

RUN chown pwsi:pwsi app.jar

USER pwsi

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
