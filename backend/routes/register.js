const express = require('express')
const router = express.Router()
const pool = require('../config/database')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')

router.post('/', async (req, res) => {
    const { email, password } = req.body

    if (!(email && password)) {
        return res.status(400).json({
            message: "No email or password"
        })
    }

    try{
        const [oldUser] = await pool.query(
            `SELECT * FROM users
            WHERE email = ?`,
            [email]
        )

        if(oldUser.length !== 0) {
            return res.status(400).json({
                message: "Already have an account"
            })
        }

        const hashPassword = await bcrypt.hash(password, 10)

        const [result] = await pool.query(
            `INSERT INTO users (email, password_hash)
            VALUES (?, ?)`,
            [email, hashPassword]
        )

        res.status(200).json({
            message: "Success"
        })
    }
    catch(err){
        console.log(err)
        res.status(400).json({
            message: "Failed"
        })
    }
})

module.exports = router