import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'

//App config 
const app = express()
const port = process.env.PORT || 4000
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
connectDB()
connectCloudinary()

//middlewares
app.use(express.json())
app.use(cors())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/api/cart' , cartRouter)

//API Endpoints
app.use('/api/user' , userRouter)
app.use('/api/product' , productRouter)

app.get('/' , (req , res) => {
    res.send("API Working")
})

app.listen(port , () => console.log("Server Started on PORT: " + port ))

