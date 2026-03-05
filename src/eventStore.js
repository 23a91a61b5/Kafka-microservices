const processedEvents = new Map();

const getProcessedEvents = () => {
    return Array.from(processedEvents.values());
};

const processEvent = (event) => {
    if (processedEvents.has(event.eventId)) {
        console.log(`Duplicate event detected and skipped: ${event.eventId}`);
        return false;
    }
    
    console.log(`[CONSUMED] ID: ${event.eventId} | User: ${event.userId} | Type: ${event.eventType}`);
    
    processedEvents.set(event.eventId, {
        eventId: event.eventId,
        userId: event.userId,
        eventType: event.eventType,
        timestamp: event.timestamp
    });
    return true;
};

const clearEvents = () => {
    processedEvents.clear();
};

module.exports = { getProcessedEvents, processEvent, clearEvents };
