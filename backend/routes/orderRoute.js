import express from 'express'
import {placeOrder , placeOrderStripe , placeOrderRazorpay , allOrders , userOrders , updateStatus , verifyStripe} from '../controllers/orderController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/auth.js'

const orderRouter = express.Router()

//Admin features
orderRouter.post('/list' ,adminAuth, allOrders)
orderRouter.post('/status' ,adminAuth, updateStatus)

//payment features 
orderRouter.post('/place' ,authUser, placeOrder)
orderRouter.post('/stripe' ,authUser, placeOrderStripe)
orderRouter.post('/verifyStripe' ,authUser, verifyStripe)
orderRouter.post('/razorpay' ,authUser, placeOrderRazorpay)

//user feature 
orderRouter.get('/userorders' , authUser , userOrders)
orderRouter.post('/userorders' , authUser , userOrders)


export default orderRouter