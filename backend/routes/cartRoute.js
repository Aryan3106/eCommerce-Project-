import express from 'express'
import { addTocart , getUserCart , getUserOrders , updateCart } from '../controllers/cartController.js'
import authUser from '../middleware/auth.js'

const cartRouter = express.Router()

cartRouter.post('/get' , authUser , getUserCart)
cartRouter.post('/orders' , authUser , getUserOrders)
cartRouter.post('/add' , authUser , addTocart)
cartRouter.post('/update' , authUser , updateCart)

export default cartRouter