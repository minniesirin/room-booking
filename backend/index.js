require('dotenv').config()
const express = require('express')
const cors = require('cors')
const roomsRouter = require('./routes/rooms')
const registerRouter = require('./routes/register')
const loginRouter = require('./routes/login')
const bookingRouter = require('./routes/booking')

const app = express()
const corsOption = {
    origin: process.env.FRONTEND_URL
}

app.use(cors(corsOption))
app.use(express.json())

app.use('/api/rooms', roomsRouter)
app.use('/api/register', registerRouter)
app.use('/api/login', loginRouter)
app.use('/api/booking', bookingRouter)

app.listen(process.env.PORT, () => {
    console.log('Server started successfully')
})