const express = require('express')
const router = express.Router()
const pool = require('../config/database')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')

router.post('/', async (req, res) => {
    const { email, password } = req.body

    if(!(email && password)){
        return res.status(400).json({
            messgae: "No email or password"
        })
    }

    try{
        const [rows] = await pool.query(
            `SELECT * FROM users
            WHERE email = ?`,
            [email]
        )

        if(rows.length === 0){
            return res.status(401).json({
                message: "Invalid username or password"
            })
        }

        const user = rows[0]

        if(email && (await bcrypt.compare(password, user.password_hash))){
            const token = jwt.sign({
                id: user.id,
                email: user.email
            }, process.env.JWT_SECRET, { expiresIn: '1h' })

            return res.status(200).json({
                message: "Login successfully",
                token
            })
        }

        res.status(400).json({
            messgae: "Invalid username or password"
        })
    }
    catch(err){
        console.log(err)
        res.status(400).json({
            messgae: "Failed"
        })
    }
})

module.exports = router