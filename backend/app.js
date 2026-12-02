/**
 * Global packages
 */
const express = require('express');

/**
 * Local packages
 */
const {PORT} = require('./config/env');
const authRoutes = require('./routes/auth.route');
const userRoutes = require('./routes/user.route');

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

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
