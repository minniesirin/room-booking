const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const { createBooking, getBookingsByFilter, getBookingsByUser } = require('../services/bookingServices')

// คืน rows ของห้อง roomId ที่จองในวันที่ date สำหรับเช็กสล็อตว่าง / ไม่ว่าง
router.get('/', auth, async (req, res) => {
    const { roomId, date } = req.query

    try{
        const result = await getBookingsByFilter({
            room_id: roomId,
            date: date
        })
        res.status(result.status).json({
            message: result.message,
            ...( result.bookings ? { bookings: result.bookings } : {} )
        })
    }
    catch(err){
        console.log(err)
    }
})

// คืน rows ที่จองโดย userId ที่ JOIN กับชื่อห้อง, สถานที่แล้ว
router.get('/me', auth, async (req, res) => {
    const userId = req.user.id

    try{
        const result = await getBookingsByUser(userId)
        res.status(result.status).json({
            message: result.message,
            ...( result.bookings ? { bookings: result.bookings }: {} )
        })
    }
    catch(err){
        console.log(err)
    }
})

router.post('/', auth, async (req, res) => {
    const { roomId, startTime, endTime } = req.body
    const userId = req.user.id

    const start = new Date(startTime)
    const end = new Date(endTime)

    if(!roomId || !userId || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())){
        
        return res.status(400).json({
            message: "Invalid info"
        })
    }

    try{
        const result = await createBooking({
            roomId,
            userId,
            startTime: start,
            endTime: end
        })

        return res.status(result.status).json({
            message: result.message,
            ...(result.bookingId ? { bookingId: result.bookingId } : {}),
        })
    }
    catch(err){
        if(err.code === 'ER_LOCK_DEADLOCK'){
            return res.status(409).json({ message: "Try again" })
        }
        console.log(err)
        return res.status(500).json({ message: "Internal server error" })
    }
})

module.exports = router