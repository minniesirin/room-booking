const express = require('express')
const router = express.Router()
const pool = require('../config/database')

router.get('/', async (req, res) => {
    const limitParams = req.query.limit

    try{
        if(!limitParams){
            const [result] = await pool.query(
                `SELECT * FROM rooms
                WHERE is_active != FALSE`
            )

            return res.status(200).json({
                message: "Success",
                rooms: result
            })
        }

        const limit = Number(limitParams)
        if(Number.isNaN(limit) || limit < 0){
            return res.status(400).json({ message: "Limit value error" })
        }

        const [limitedRoom] = await pool.query(
            `SELECT * FROM rooms
            LIMIT ?`,
            [limit]
        )
        res.json({
            message: "Success",
            rooms: limitedRoom
        })
    }
    catch(err){
        console.log(err)
        res.status(404).json({
            message: "Failed"
        })
    }
})

router.get('/:id', async (req, res) => {
    const { id } = req.params

    try{
        const [result] = await pool.query(
            `SELECT * FROM rooms
            WHERE id = ?`,
            [id]
        )

        res.status(200).json({
            message: "Success",
            rooms: result
        })
    }
    catch(err){
        console.log(err)
        res.status(404).json({
            message: "Failed"
        })
    }
})

module.exports = router