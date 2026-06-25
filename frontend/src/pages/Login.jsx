import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { ShopContext } from '../context/ShopContext'

const Login = () => {
  const [currentState, setCurrentState] = useState('login')
  const { token , setToken, navigate, backendUrl } = useContext(ShopContext)

  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    try {
      const endpoint = currentState === 'Sign Up'
        ? `${backendUrl}/api/user/register`
        : `${backendUrl}/api/user/login`

      const payload = currentState === 'Sign Up'
        ? { name, email, password }
        : { email, password }

      const response = await axios.post(endpoint, payload)

      if (response.data.success) {
        const authToken = response.data.token
        setToken(authToken)
        localStorage.setItem('token', authToken)
        toast.success(currentState === 'Sign Up' ? 'Account created successfully' : 'Logged in successfully')
        navigate('/')
      } else {
        toast.error(response.data.msg || response.data.message || 'Authentication failed')
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || error.response?.data?.message || error.message || 'Authentication failed')
    }
  }

  useEffect(() => {
    if(token){
      navigate('/')
    }
  } , [])


  return (
     <form onSubmit={onSubmitHandler} action="" className='flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800'>
      <div className='inline-flex items-center gap-2 mb-2 mt-10 '>
         <p className='prata-regular text-3xl'>{currentState}</p>
         <hr className='border-none h-[1.5px] w-8 bg-gray-800 ' />
      </div>
      
      {currentState === 'login' ? '' : <input onChange={(e) => setName(e.target.value)} value={name} type="text" className='w-full px-3 py-2 border border-gray-800 '  placeholder='Name' required/> }
      <input onChange={(e) => setEmail(e.target.value)} value={email} type="email" className='w-full px-3 py-2 border border-gray-800 '  placeholder='Email' required/>
      <input onChange={(e) => setPassword(e.target.value)} value={password} type="password" className='w-full px-3 py-2 border border-gray-800 '  placeholder='Password' required/>
      <div className='w-full flex justify-between text-sm mt-[-8px]'>
        <p className='cursor-pointer'>Forgot your password?</p>
        {
          currentState === 'login'
          ? <p onClick={() => setCurrentState('Sign Up')} className='cursor-pointer'>Create account</p> 
          : <p onClick={() => setCurrentState('login')} className='cursor-pointer'>Login Here</p>
        }
      </div>
      <button className='bg-black text-white font-light px-8 py-2 mt-4'>{currentState === 'login' ? 'Sign In' : 'Sign up'}</button>
     </form>
  )
}

export default Login