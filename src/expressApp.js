const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { producer } = require('./kafkaClient');
const { getProcessedEvents } = require('./eventStore');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());

app.post('/events/generate', async (req, res) => {
    const { userId, eventType, payload } = req.body;

    if (!userId || !eventType) {
        return res.status(400).json({ error: 'Missing userId or eventType' });
    }

    const userEvent = {
        eventId: uuidv4(),
        userId,
        eventType,
        timestamp: new Date().toISOString(),
        payload: payload || {}
    };

    try {
        await producer.send({
            topic: process.env.KAFKA_TOPIC || 'user-activity-events',
            messages: [{ value: JSON.stringify(userEvent) }],
        });
        console.log(`Event Published: ${userEvent.eventId}`);
        res.status(201).json({ eventId: userEvent.eventId });
    } catch (error) {
        console.error('Producer Error:', error);
        res.status(500).json({ error: 'Failed to publish event to Kafka' });
    }
});

app.get('/events/processed', (req, res) => {
    const events = getProcessedEvents();
    res.json(events);
});

module.exports = app;
