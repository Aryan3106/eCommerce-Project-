import orderModel from "../models/orderModel.js"
import userModel from "../models/userModel.js"
import Stripe from "stripe"

//global variables 
const currency = 'usd'
const deliveryCharge = 10

//GATEWAY INTIALIZED 
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

//Placing order using cod
const placeOrder = async (req , res) => {
    try {
        
        const {userId , items , amount , address} = req.body

        const orderData = {
            userId: String(userId),
            items,
            address,
            amount,
            paymentMethod:"COD",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await userModel.findByIdAndUpdate(userId, {
            $push: { orders: newOrder.toObject() },
            cartData: {},
        })

        res.json({success: true , message:"Order Placed"})


    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

//using stripe
const placeOrderStripe = async (req , res) => {
    try {
          const {userId , items , amount , address , frontendUrl} = req.body
          const origin = frontendUrl || req.headers.origin || 'http://localhost:5173'

          const orderData = {
            userId: String(userId),
            items,
            address,
            amount,
            paymentMethod:"Stripe",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        const line_items = items.map((item) => ({
            price_data: {
                currency: currency,
                product_data: {
                    name: item.name
                },
                unit_amount: Math.round(item.price * 100)
            },
            quantity: item.quantity
        }))

        line_items.push({
            price_data: {
                currency: currency,
                product_data: {
                    name: 'Delivery Charges'
                },
                unit_amount: deliveryCharge * 100
            },
            quantity: 1
        })

        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
            line_items,
            mode: 'payment',
        })

        res.json({success: true , session_url: session.url})

    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

const verifyStripe = async (req , res) => {
    try {
        const { orderId, success } = req.body
        const { userId } = req.body

        if (!orderId) {
            return res.json({success: false , message: "Order id is required"})
        }

        const order = await orderModel.findById(orderId)

        if (!order || String(order.userId) !== String(userId)) {
            return res.json({success: false , message: "Invalid order"})
        }

        if (success === 'true' || success === true) {
            if (order.payment) {
                return res.json({success: true , message: "Payment already verified"})
            }

            await orderModel.findByIdAndUpdate(orderId, { payment: true })
            const updatedOrder = await orderModel.findById(orderId).lean()

            await userModel.findByIdAndUpdate(userId, {
                $push: { orders: updatedOrder },
                cartData: {},
            })

            return res.json({success: true , message: "Payment successful"})
        }

        await orderModel.findByIdAndDelete(orderId)
        res.json({success: false , message: "Payment cancelled"})
    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

//using razorpay
const placeOrderRazorpay = async (req , res) => {
    res.json({success: false , message: "Razorpay payment is not available yet"})
}

//all orders data for admin panel 
const allOrders = async (req , res) => {
    try {
        const users = await userModel.find({}, { orders: 1, name: 1, email: 1 })
        let orders = users.flatMap((user) =>
            (user.orders || []).map((order) => ({
                ...order,
                userName: user.name,
                userEmail: user.email,
            }))
        )

        try {
            const dbOrders = await Promise.race([
                orderModel.find({}).sort({ date: -1 }).lean(),
                new Promise((resolve) => setTimeout(() => resolve([]), 3000)),
            ])

            const existingIds = new Set(
                orders.map((order) => order._id?.toString()).filter(Boolean)
            )

            for (const order of dbOrders) {
                const orderId = order._id?.toString()
                if (orderId && !existingIds.has(orderId)) {
                    orders.push(order)
                }
            }
        } catch (error) {
            console.log(error)
        }

        orders.sort((a, b) => (b.date || 0) - (a.date || 0))
        res.json({success: true , orders})
    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

//user order data for frontend
const userOrders = async (req , res) => {
    try {
        const { userId } = req.body

        const userData = await userModel.findById(userId)
        if (!userData) {
            return res.json({success: false , message: "User not found"})
        }

        res.json({success: true , orders: userData.orders || []})
    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

//update order status from admin panel
const updateStatus = async (req , res) => {
    try {
        const { orderId, status } = req.body

        if (!orderId || !status) {
            return res.json({success: false , message: "Order id and status are required"})
        }

        await orderModel.findByIdAndUpdate(orderId, { status })

        const users = await userModel.find({ orders: { $exists: true, $not: { $size: 0 } } })

        await Promise.all(
            users
                .filter((user) =>
                    user.orders.some((order) => String(order._id) === String(orderId))
                )
                .map((user) => {
                    const orders = user.orders.map((order) =>
                        String(order._id) === String(orderId) ? { ...order, status } : order
                    )
                    return userModel.findByIdAndUpdate(user._id, { orders })
                })
        )

        res.json({success: true , message: "Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success: false , message: error.message})
    }
}

export {placeOrder , placeOrderStripe , placeOrderRazorpay , allOrders , userOrders , updateStatus , verifyStripe}
