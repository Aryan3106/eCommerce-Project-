import React, { useContext, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'

const Verify = () => {
  const [searchParams] = useSearchParams()
  const success = searchParams.get('success')
  const orderId = searchParams.get('orderId')
  const { backendUrl, token, navigate, setCartItems } = useContext(ShopContext)

  useEffect(() => {
    const verifyPayment = async () => {
      if (!token) {
        toast.error('Please login to verify payment')
        navigate('/login')
        return
      }

      try {
        const response = await axios.post(
          `${backendUrl}/api/order/verifyStripe`,
          { orderId, success },
          { headers: { token } }
        )

        if (response.data.success) {
          setCartItems({})
          toast.success(response.data.message || 'Payment successful')
          navigate('/orders')
        } else {
          toast.error(response.data.message || 'Payment failed')
          navigate('/cart')
        }
      } catch (error) {
        toast.error(error.response?.data?.message || error.message || 'Payment verification failed')
        navigate('/cart')
      }
    }

    verifyPayment()
  }, [])

  return (
    <div className='border-t pt-16 text-center py-20 text-gray-600'>
      <p>Verifying your payment...</p>
    </div>
  )
}

export default Verify
