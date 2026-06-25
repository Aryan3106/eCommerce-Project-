import axios from 'axios'
import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import { backendUrl, currency } from '../App'
import {toast} from 'react-toastify'

const List = ({token}) => {

  const [list , setList] = useState([])

  const fetchList = async () => {
    try {

      const response = await axios.get(backendUrl + '/api/product/list')

      if(response.data.success){
        setList(response.data.products);
      } else {
        toast.error(response.data.message)
      }

      
      


    } catch (error) {
      console.log(error);
      toast.error(error.message)
      
    }
  }

  const removeProduct = async (id) => {
    try {

      const response = await axios.post(backendUrl + '/api/product/remove' , {id} , {headers: {token}})

      if(response.data.success){
        toast.success(response.data.msg || 'Product removed successfully')
        await fetchList()
      } else {
        toast.error(response.data.msg || response.data.message || 'Failed to remove product')
      }
      
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.msg || error.response?.data?.message || error.message)
    }
  }

  useEffect(() => {fetchList()} , [])

  return (
    <>
      <p className='mb-2'>All Products List</p>
      <div className='flex flex-col gap-2'>
        {/* List Table */}

            <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm'>
              <b>Image</b>
              <b>Name</b>
              <b>Category</b>
              <b>Price</b>
              <b className='text-center'>Action</b>
            </div>

         {/* Product List */}

         {
          list.map((item , index) => {
            const imageUrl = Array.isArray(item.image) && item.image.length > 0 ? item.image[0] : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80'

            return (
              <div className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border text-sm' key={index}>
                <img className='w-12 h-12 object-cover' src={imageUrl} alt={item.name || 'Product'} />
                <p>{item.name}</p>
                <p>{item.category}</p>
                <p>{currency}{item.price}</p>
                <p onClick={() => removeProduct(item._id)} className='text-right md:text-center cursor-pointer text-lg'>X</p>
              </div>
            )
          })
         }

      </div>
    </>
  )
}

export default List