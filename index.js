const express = require('express');
const cors = require('cors');
const connectDB = require('./app/db/db');
const bodyParser = require("body-parser");
const path = require('path');
const morgan = require('morgan');
require('dotenv').config();


const app = express();

// Middleware setup for CORS
app.use(cors({
    origin: ["http://localhost:3000", "http://localhost:3001", "http://192.168.0.123:3000",],
    methods: ["GET", "POST", "HEAD", "PUT", "PATCH", "DELETE"],
    credentials: true
}));

// Use Morgan for logging
app.use(morgan('dev'));

// Middleware to parse JSON bodies
app.use('/media', express.static(path.join(__dirname, 'uploads')));
app.use('/receipts', express.static(path.join(__dirname, 'receipts')));
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));
app.use(express.json());

// Connect to MongoDB
connectDB();

// Default route (for testing or a simple greeting)
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to Welcome to  Dr.Ambedkar Vanvasi Kalyan Trust (DAVKT)', error: false });
});

// API Routes
// app.use('/api/v1', routes); 
require('./app/routes/index')(app);
require('./app/routes/media')(app);


// Create HTTP Server

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
});
