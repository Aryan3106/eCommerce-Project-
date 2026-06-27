import jwt from 'jsonwebtoken'

const authUser = async (req , res , next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization
    const token = req.headers.token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : authHeader)

    if(!token){
        return res.json({success: false , message: "Not Authorized login again"})
    }

    try {
        const token_decode = jwt.verify(token , process.env.JWT_SECRET)
        if (!token_decode.id) {
            return res.json({success: false , message: "Invalid user token. Please login again"})
        }
        req.body = req.body || {}
        req.body.userId = String(token_decode.id)
        req.userId = String(token_decode.id)
        next()
    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }

}

export default authUser