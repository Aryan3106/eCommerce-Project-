import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import axios from 'axios'
import { toast } from 'react-toastify'

const Orders = () => {
  const { backendUrl, token, currency, navigate } = useContext(ShopContext)

  const [orderData, setOrderData] = useState([])
  const [loading, setLoading] = useState(false)

  const formatDate = (timestamp) => {
    if (!timestamp) return ''
    return new Date(timestamp).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const loadOrderData = async () => {
    if (!token) {
      setOrderData([])
      setLoading(false)
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        `${backendUrl}/api/cart/orders`,
        {},
        {
          headers: { token },
          timeout: 10000,
        }
      )

      if (response.data.success) {
        const allOrdersItem = []

        ;(response.data.orders || []).forEach((order) => {
          ;(order.items || []).forEach((item) => {
            allOrdersItem.push({
              ...item,
              status: order.status,
              payment: order.payment,
              paymentMethod: order.paymentMethod,
              date: order.date,
            })
          })
        })

        setOrderData(allOrdersItem.reverse())
      } else {
        setOrderData([])
        toast.error(response.data.message || 'Failed to load orders')
      }
    } catch (error) {
      console.error('Orders error:', error)
      setOrderData([])
      if (error.code === 'ECONNABORTED') {
        toast.error('Orders request timed out. Restart the backend server and try again.')
      } else {
        toast.error(error.response?.data?.message || error.message || 'Failed to load orders')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrderData()
  }, [token, backendUrl])

  return (
    <div className='border-t pt-16'>
      <div className='text-2xl '>
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      {loading ? (
        <p className='py-8 text-gray-500'>Loading orders...</p>
      ) : !token ? (
        <div className='py-8 text-gray-500'>
          <p>Please login to view your orders.</p>
          <button
            onClick={() => navigate('/login')}
            className='mt-4 bg-black text-white px-6 py-2 text-sm'
          >
            Login
          </button>
        </div>
      ) : orderData.length === 0 ? (
        <p className='py-8 text-gray-500'>No orders yet.</p>
      ) : (
        <div>
          {orderData.map((item, index) => (
            <div
              key={index}
              className='py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4'
            >
              <div className='flex items-start gap-6 text-sm '>
                <img
                  className='w-16 sm:w-20'
                  src={Array.isArray(item.image) ? item.image[0] : item.image}
                  alt={item.name || 'Product'}
                />
                <div>
                  <p className='sm:text-base font-medium'>{item.name}</p>
                  <div className='flex items-center gap-3 mt-2 text-base text-gray-700 '>
                    <p className='text-lg'>{currency}{item.price}</p>
                    <p>Quantity: {item.quantity || 1}</p>
                    <p>Size: {item.size || 'N/A'}</p>
                  </div>
                  <p className='mt-1'>
                    Date: <span className='text-gray-400'>{formatDate(item.date)}</span>
                  </p>
                  <p className='mt-1'>Payment: <span className='text-gray-400'>{item.paymentMethod}</span></p>
                </div>
              </div>
              <div className='md:w-1/2 flex justify-between '>
                <div className='flex items-center gap-2 '>
                  <p className='min-w-2 h-2 rounded-full bg-green-500'></p>
                  <p className='text-sm md:text-base uppercase'>{item.status || 'Order Placed'}</p>
                </div>
                <button onClick={loadOrderData} className='border px-4 py-2 text-sm font-medium rounded-sm '>
                  TRACK ORDER
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
