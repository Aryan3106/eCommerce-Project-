import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

const Orders = ({ token, setToken }) => {
  const [orders, setOrders] = useState([])

  const handleAuthError = (error) => {
    const status = error.response?.status
    const msg = error.response?.data?.msg || error.response?.data?.message || error.message || ''

    if (status === 401 || status === 403 || msg.toLowerCase().includes('expired')) {
      localStorage.removeItem('adminToken')
      localStorage.removeItem('token')
      setToken('')
      toast.error('Session expired. Please login again.')
      return true
    }

    return false
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const fetchAllOrders = async () => {
    if (!token) return

    try {
      const response = await axios.post(
        backendUrl + '/api/order/list',
        {},
        { headers: { token }, timeout: 15000 }
      )

      if (response.data.success) {
        setOrders(response.data.orders || [])
      } else {
        toast.error(response.data.message || response.data.msg || 'Failed to load orders')
      }
    } catch (error) {
      console.error(error)
      if (!handleAuthError(error)) {
        toast.error(error.response?.data?.message || error.response?.data?.msg || error.message || 'Failed to load orders')
      }
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/order/status',
        { orderId, status },
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success(response.data.message || 'Status updated')
        await fetchAllOrders()
      } else {
        toast.error(response.data.message || 'Failed to update status')
      }
    } catch (error) {
      console.error(error)
      if (!handleAuthError(error)) {
        toast.error(error.response?.data?.message || error.message || 'Failed to update status')
      }
    }
  }

  useEffect(() => {
    fetchAllOrders()
  }, [token])

  return (
    <div>
      <p className='mb-2'>All Orders</p>

      <div className='flex flex-col gap-2'>
        <div className='hidden md:grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm'>
          <b>Item</b>
          <b>Customer</b>
          <b>Amount</b>
          <b>Payment</b>
          <b>Status</b>
          <b>Date</b>
        </div>

        {orders.length === 0 ? (
          <p className='py-6 text-gray-500'>No orders placed yet.</p>
        ) : (
          orders.map((order, index) => {
            const firstItem = order.items?.[0]
            const imageUrl =
              Array.isArray(firstItem?.image) && firstItem.image.length > 0
                ? firstItem.image[0]
                : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80'
            const customerName = order.address
              ? `${order.address.firstName || ''} ${order.address.lastName || ''}`.trim()
              : order.userName || 'Customer'
            const itemCount = order.items?.length || 0

            return (
              <div
                className='grid grid-cols-[1fr_2fr_1fr] md:grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] items-center gap-2 py-2 px-2 border text-sm'
                key={order._id || index}
              >
                <div className='flex items-center gap-2'>
                  <img className='w-12 h-12 object-cover' src={imageUrl} alt={firstItem?.name || 'Product'} />
                  <div>
                    <p className='font-medium'>{firstItem?.name || 'Order item'}</p>
                    <p className='text-xs text-gray-500'>{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
                  </div>
                </div>

                <div>
                  <p>{customerName || 'Customer'}</p>
                  <p className='text-xs text-gray-500'>{order.address?.city || order.userEmail || ''}</p>
                </div>

                <p>{currency}{order.amount}</p>
                <p>{order.paymentMethod || 'COD'}</p>

                <select
                  value={order.status || 'Order Placed'}
                  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                  className='border px-2 py-1 rounded'
                >
                  <option value='Order Placed'>Order Placed</option>
                  <option value='Packing'>Packing</option>
                  <option value='Shipped'>Shipped</option>
                  <option value='Out for delivery'>Out for delivery</option>
                  <option value='Delivered'>Delivered</option>
                </select>

                <div className='flex items-center gap-2'>
                  <img className='w-4' src={assets.parcel_icon} alt="" />
                  <p>{formatDate(order.date)}</p>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Orders
