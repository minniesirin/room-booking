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

// สร้าง booking ใหม่ 
router.post('/', auth, async (req, res) => {
    const { roomId, date, startTime, endTime } = req.body
    const userId = req.user.id

    const start = new Date(startTime)
    const end = new Date(endTime)

    if(!roomId || !userId || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())){
        
        return res.status(400).json({
            message: "Invalid info"
        })
    }

    try{
        // เช็กว่า userId จองไปกี่ชั่วโมงแล้วใน date ปัจจุบัน
        const bookedResult = await getBookingsByFilter({
            user_id: userId,
            date: date
        })
        
        // คำนวณเวลาที่ userId จองไปแล้ว
        const usedMinutes = bookedResult.bookings.reduce((acc, b) => {
            const st = new Date(b.start_time).getTime()
            const en = new Date(b.end_time).getTime()
            const diffMinutes = (en - st) / (1000 * 60)
            return acc + diffMinutes
        }, 0)

        // คำนวณเวลาที่ขอจองมา
        const requestMinutes = (end.getTime() - start.getTime()) / (1000 * 60)

        // จองแล้ว + กำลังจะจอง มากกว่า 2 ชั่วโมง
        if(usedMinutes + requestMinutes > 2 * 60){
            return res.status(400).json({ message: "No quota left" })
        }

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