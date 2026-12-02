const jwt = require('jsonwebtoken')

function verifytoken(req, res, next){
    const token = req.headers['authorization']?.split(' ')[1] || ''

    if(!token){
        return res.status(403).json({ message: "No token found" })
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
    }
    catch(err){
        console.log(err)
        return res.status(401).json({ message: "Invalid token" })
    }

    return next()
}

module.exports = verifytoken