# Core Event-Driven Microservice with Apache Kafka

A foundational microservice acting as an Apache Kafka producer and consumer to demonstrate event-driven architecture, built with Node.js and Express.

## Architectural Overview
This service follows an event-driven pattern:
1. **Producer**: Exposes a REST API (`POST /events/generate`) to accept user activity data. It transforms this data into a standardized `UserEvent` format and publishes it to the `user-activity-events` Kafka topic.
2. **Kafka Message Broker**: Decouples the producer and consumer, efficiently buffering messages and ensuring potential distributed handling.
3. **Consumer**: Subscribes to the `user-activity-events` topic, processing messages in real-time. It employs idempotency (using an in-memory `Set`/`Map`) to prevent processing duplicate `eventId`s, simulating resilient distributed behavior.
4. **Query API**: Exposes a REST API (`GET /events/processed`) to view successfully consumed events stored in memory.

## Setup Instructions

### Prerequisites
- Docker & Docker Compose
- Node.js (v18+) for local testing/development

### 1. Environment Configuration
Copy the sample environment file to configure the app:
```bash
cp .env.example .env
```
Ensure the configuration points to Kafka (`KAFKA_BROKER=kafka:9092`).

### 2. Run with Docker Compose
To orchestrate Zookeeper, Kafka, and the Application:
```bash
docker-compose up --build
```
> Wait a few seconds for Kafka to initialize before sending requests. The app service will automatically retry connections to Kafka if it is still booting.

## API Documentation

### 1. Publish Event
**Endpoint:** `POST /events/generate`
**Description:** Generates an event and publishes it to Kafka.

**Request Payload:**
```json
{
  "userId": "user_123",
  "eventType": "LOGIN",
  "payload": { "device": "mobile" }
}
```

**Response (201 Created):**
```json
{
  "eventId": "123e4567-e89b-12d3-a456-426614174000"
}
```

### 2. Retrieve Processed Events
**Endpoint:** `GET /events/processed`
**Description:** Retrieves all unique events processed by the consumer securely from the in-memory store.

**Response (200 OK):**
```json
[
  {
    "eventId": "123e4567-e89b-12d3-a456-426614174000",
    "userId": "user_123",
    "eventType": "LOGIN",
    "timestamp": "2023-11-01T10:00:00.000Z"
  }
]
```

## Running Tests

We implement both unit tests (mocking Kafka) and integration tests (requiring a running Kafka server).

### Unit Tests
Run locally without Docker:
```bash
npm install
npm run test:unit
```

### Integration Tests
To run integration tests, the Docker containers must be actively running (so `localhost:3000` is exposed).
You can run integration tests within the running app container via `docker-compose exec`:
```bash
docker-compose exec app-service npm run test:integration
```
This hits the actual API and verifies messages flow completely from Publisher -> Kafka -> Consumer -> Memory Store.