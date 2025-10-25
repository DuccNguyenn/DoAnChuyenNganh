import { auth } from '@/auth'
import AboutPage from '@/Page/Customer/AboutPage/about'
import { sendRequest } from '@/utils/api'
import React from 'react'

const page = async () => {
  
  const res  = await sendRequest<IBackendRes<any>>({
    url: `${process.env.NEXT_PUBLIC_BE_URL}/comments`,
    method: "GET",
  })
  
  return (
    <>
      <AboutPage comments = {res.data}/>
    </>
  )
}

export default page