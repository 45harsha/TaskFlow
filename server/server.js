const path = require('path');
const dotenv = require('dotenv');

// Load environment variables reliably regardless of current working directory
dotenv.config({ path: path.join(__dirname, '.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`TaskFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start TaskFlow server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
