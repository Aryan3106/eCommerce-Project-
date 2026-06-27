import jwt from 'jsonwebtoken'

const adminAuth = async (req , res , next) => {
    try {
        const authHeader = req.headers.authorization || req.headers.Authorization || req.headers.token
        if (!authHeader) {
            return res.status(401).json({success: false , msg: "Not Authorized Login Again!"})
        }

        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader
        const token_decode = jwt.verify(token, process.env.JWT_SECRET)

        if (!token_decode || token_decode.admin !== true || token_decode.email !== process.env.ADMIN_EMAIL) {
            return res.status(403).json({success: false , msg: "Not Authorized Login Again!"})
        }
        next()
    } catch (error) {
        console.log(error)
        const message = error.name === 'TokenExpiredError'
            ? 'Session expired. Please login again.'
            : error.message
        res.status(403).json({success: false , msg: message, message})
    }
}

export default adminAuth