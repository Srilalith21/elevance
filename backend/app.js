/**
 * Global packages
 */
const express = require('express');

/**
 * Local packages
 */
const {PORT} = require('./config/env');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.route');
const userRoutes = require('./routes/user.route');
const postRoutes = require('./routes/post.route');

const app = express();

// Middleware
app.use(express.json());

// Request logger
app.use((req,res,next)=>{
  console.log(`${req.method} ${req.url}`);
  next();
})

// Routes
app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/post',postRoutes);

// Start the server
connectDB().then(()=>{
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch((err)=>{
  console.error('Failed to connect to the database', err);
});