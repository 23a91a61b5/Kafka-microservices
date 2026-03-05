const { processEvent, getProcessedEvents, clearEvents } = require('../../eventStore');

describe('Event Store and Idempotency Unit Tests', () => {
    beforeEach(() => {
        clearEvents();
    });

    it('should process and store a new event', () => {
        const event = {
            eventId: '123',
            userId: 'user1',
            eventType: 'LOGIN',
            timestamp: new Date().toISOString()
        };

        const result = processEvent(event);
        expect(result).toBe(true);

        const events = getProcessedEvents();
        expect(events.length).toBe(1);
        expect(events[0].eventId).toBe('123');
    });

    it('should not process a duplicate event (Idempotency)', () => {
        const event = {
            eventId: '123',
            userId: 'user1',
            eventType: 'LOGIN',
            timestamp: new Date().toISOString()
        };

        // First processing
        const result1 = processEvent(event);
        expect(result1).toBe(true);

        // Second processing with same eventId
        const result2 = processEvent(event);
        expect(result2).toBe(false);

        const events = getProcessedEvents();
        expect(events.length).toBe(1); // Still only 1 event
    });
});
