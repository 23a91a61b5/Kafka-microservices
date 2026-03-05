const request = require('supertest');

const API_URL = process.env.API_URL || 'http://localhost:3000';

describe('End-to-End Integration Tests', () => {
    it('should generate an event and eventually process it', async () => {
        const payload = { userId: 'int-user', eventType: 'PRODUCT_VIEW', payload: { product: '123' } };

        const generateRes = await request(API_URL)
            .post('/events/generate')
            .send(payload);

        expect(generateRes.status).toBe(201);
        const eventId = generateRes.body.eventId;
        expect(eventId).toBeDefined();

        let found = false;
        let attempts = 0;

        while (!found && attempts < 10) {
            await new Promise(resolve => setTimeout(resolve, 1000));

            const processedRes = await request(API_URL).get('/events/processed');
            expect(processedRes.status).toBe(200);

            const events = processedRes.body;
            const matchedEvent = events.find(e => e.eventId === eventId);

            if (matchedEvent) {
                expect(matchedEvent.userId).toBe('int-user');
                expect(matchedEvent.eventType).toBe('PRODUCT_VIEW');
                found = true;
            }
            attempts++;
        }

        expect(found).toBe(true);
    }, 15000);
});
