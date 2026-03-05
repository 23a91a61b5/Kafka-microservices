const app = require('./expressApp');
const { producer, consumer } = require('./kafkaClient');
const { processEvent } = require('./eventStore');
const dotenv = require('dotenv');

dotenv.config();

const runConsumer = async () => {
  await consumer.connect();
  await consumer.subscribe({
    topic: process.env.KAFKA_TOPIC || 'user-activity-events',
    fromBeginning: true
  });

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const rawValue = message.value.toString();
        const event = JSON.parse(rawValue);
        processEvent(event);
      } catch (err) {
        console.error('Consumer Processing Error:', err.message);
      }
    },
  });
};

const start = async () => {
  try {
    await producer.connect();
    await runConsumer();
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`✅ Service running on port ${port}`);
    });
  } catch (err) {
    console.error('❌ Failed to start service:', err);
    process.exit(1);
  }
};

if (require.main === module) {
  start();
}

module.exports = { start, runConsumer };