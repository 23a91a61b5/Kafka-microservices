const request = require('supertest');
const app = require('../../expressApp');
const { producer } = require('../../kafkaClient');
const { getProcessedEvents, clearEvents } = require('../../eventStore');

// Mock Kafka producer
jest.mock('../../kafkaClient', () => ({
    producer: {
        send: jest.fn()
    }
}));

// Mock the event Store partially to inject data if needed
jest.mock('../../eventStore', () => {
    const originalModule = jest.requireActual('../../eventStore');
    return {
        ...originalModule,
        getProcessedEvents: jest.fn()
    };
});

describe('API Routes Unit Tests', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /events/generate', () => {
        it('should return 400 if userId is missing', async () => {
            const response = await request(app)
                .post('/events/generate')
                .send({ eventType: 'LOGIN' });

            expect(response.status).toBe(400);
            expect(response.body.error).toBeDefined();
        });

        it('should return 201 and publish event successfully', async () => {
            producer.send.mockResolvedValueOnce(true);

            const response = await request(app)
                .post('/events/generate')
                .send({ userId: 'user1', eventType: 'LOGIN' });

            expect(response.status).toBe(201);
            expect(response.body.eventId).toBeDefined();
            expect(producer.send).toHaveBeenCalledTimes(1);
        });

        it('should return 500 if Kafka producer fails', async () => {
            producer.send.mockRejectedValueOnce(new Error('Kafka Down'));

            const response = await request(app)
                .post('/events/generate')
                .send({ userId: 'user1', eventType: 'LOGIN' });

            expect(response.status).toBe(500);
            expect(response.body.error).toBe('Failed to publish event to Kafka');
        });
    });

    describe('GET /events/processed', () => {
        it('should return empty array when no events', async () => {
            getProcessedEvents.mockReturnValueOnce([]);

            const response = await request(app).get('/events/processed');
            expect(response.status).toBe(200);
            expect(response.body).toEqual([]);
        });

        it('should return stored events', async () => {
            const mockEvents = [{ eventId: '1', userId: 'user1', eventType: 'LOGIN' }];
            getProcessedEvents.mockReturnValueOnce(mockEvents);

            const response = await request(app).get('/events/processed');
            expect(response.status).toBe(200);
            expect(response.body).toEqual(mockEvents);
        });
    });
});
