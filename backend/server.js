const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

// Initialize DB Connection
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Import Route Skeletons
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const offerRoutes = require('./routes/offerRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const trainingRoutes = require('./routes/trainingRoutes');
const blogRoutes = require('./routes/blogRoutes');
const adminRoutes = require('./routes/adminRoutes');
const educatorRoutes = require('./routes/educatorRoutes');
const profileRoutes = require('./routes/profileRoutes');
const supportRoutes = require('./routes/supportRoutes');
const aiRoutes = require('./routes/aiRoutes');
const successStoryRoutes = require('./routes/successStoryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const settingRoutes = require('./routes/settingRoutes');

// API Routes
app.get('/api/test-server', (req, res) => res.json({ message: 'Server API working' }));
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/educator-check', educatorRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/support-shared', supportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api', aiRoutes);
app.use('/api/success-stories', successStoryRoutes);

app.get('/', (req, res) => {    
    res.send('Enginow Backend API Running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
