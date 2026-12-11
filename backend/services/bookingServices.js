const pool = require('../config/database')

const createBooking = async ({ roomId, userId, startTime, endTime }) => {
    const conn = await pool.getConnection()

    try{
        await conn.beginTransaction()

        const [rooms] = await conn.execute(
            `SELECT id FROM rooms
            WHERE id = ? FOR UPDATE`,
            [roomId]
        )

        if(rooms.length === 0){
            await conn.rollback()
            return { ok: false, status: 404, message: "No room with this id"}
        }

        const [overlaps] = await conn.execute(
            `SELECT id FROM bookings
            WHERE room_id = ?
            AND status IN ('confirmed', 'pending')
            AND start_time < ?
            AND end_time > ?`,
            [roomId, endTime, startTime]
        )

        if(overlaps.length > 0){
            await conn.rollback()
            return { ok: false, status: 409, message: "Overlapping with another booking"}
        }

        const [inserted] = await conn.execute(
            `INSERT INTO bookings (room_id, user_id, start_time, end_time, status)
            VALUES (?, ?, ?, ?, 'confirmed')`,
            [roomId, userId, startTime, endTime]
        )

        await conn.commit()

        return {
            ok: true,
            status: 201,
            bookingId: inserted.insertId,
            message: "Booking successful"
        }
    }
    catch(err){
        await conn.rollback()
        throw err
    }
    finally{
        conn.release()
    }
}

const getBookingsByFilter = async (filter) => {
    const { id, room_id, user_id, date, status } = filter

    let sql = `SELECT id, start_time, end_time FROM bookings WHERE 1=1\n`
    const params = []

    if(room_id){
        sql += `AND room_id = ?\n`
        params.push(room_id)
    }
    if(user_id){
        sql += `AND user_id = ?\n`
        params.push(user_id)
    }
    if(date){
        const dayStartUtc = new Date(`${date}T00:00:00+07:00`)
        const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 *60 * 1000)
        sql += `AND start_time < ?\n`
        sql += `AND end_time > ?\n`
        params.push(dayEndUtc, dayStartUtc)
    }

    try{
        const [rows] = await pool.execute(sql, params)

        return {
            ok: true,
            status: 200,
            message: "Selected",
            bookings: rows
        }
    }
    catch(err){
        throw err
    }
}

const getBookingsByUser = async (userId) => {
    try{
        const [rows] = await pool.execute(
            `SELECT bookings.id, rooms.name AS room_name, rooms.location, bookings.start_time, bookings.end_time
            FROM bookings
            LEFT JOIN rooms
            ON bookings.room_id = rooms.id
            WHERE bookings.user_id = ?
            ORDER BY bookings.created_at DESC`,
            [userId]
        )

        return {
            ok: true,
            status: 200,
            message: "Selected",
            bookings: rows
        }
    }
    catch(err){
        throw err
    }
}

module.exports = {
    createBooking,
    getBookingsByFilter,
    getBookingsByUser
}