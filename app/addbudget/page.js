"use client"
import React from 'react'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { ToastContainer, Bounce } from 'react-toastify'
import { toast } from 'react-toastify'
import Link from 'next/link'
const page = () => {
     const { data: session, status } = useSession()
  const [form, setform] = useState({
    category:"",
    amount: "",
    date: ""
  })
  const handlechange = async (e) => {
    setform({
      ...form,
      [e.target.name]: e.target.value
    }
    )
  }
  const handlesubmit = async () => {
    const response=await fetch("/api/budget", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userid: session?.user?.name,
        category: form.category,
        amount: form.amount,
        date: form.date
      })
    })
 
     if (response.ok) {
                    toast.success('🦄 Budget added successfully!', {
                        position: "top-right",
                        autoClose: 5000,
                        hideProgressBar: false,
                        closeOnClick: false,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: "colored",
                        transition: Bounce,
                    });
                }
  }
    return (
        <>
           <ToastContainer
                    position="top-right"
                    autoClose={5000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick={false}
                    rtl={false}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="colored"
                    transition={Bounce}
                />
        <div className='flex justify-center absolute left-2/6 top-1/4'>
            <form  className=' bg-slate-400 rounded-md p-10 w-fit flex flex-col gap-5'>
                <h1 className='font-bold text-xl text-center'>Set Budget</h1>
                <div className='flex items-center  gap-2'>
                    <label htmlFor="category">Category</label>
                     <select value={form.category} onChange={handlechange}  name="category" id="" className='border border-black px-4  py-2 rounded-md w-full'>
                            <option value=""></option>
                            <option value="food">Food</option>
                            <option value="travel">Travel</option>
                            <option value="shopping">Shopping</option>
                            <option value="education">Education</option>
                            <option value="entertainment">Entertainment</option>
                            <option value="bills">bills</option>
                            <option value="health">Health</option>
                            <option value="other">Other</option>

                        </select>
                </div>
                <div className='flex  items-center gap-2'>
                    <label htmlFor="amount">Amount</label>
                    <input  value={form.amount} onChange={handlechange}  type="text" name="amount" id="" className='border-black border px-4 py-2 rounded-md w-full' />
                </div>

                <div className='flex items-center  gap-2'>
                    <label htmlFor="date">Date</label>
                    <input  value={form.date} onChange={handlechange}  type="month" name="date" id="" className='border-black px-4 py-2 rounded-md w-full' />
                </div>

                <div className='flex justify-center'>
                    <button onClick={handlesubmit} className="hover:bg-white px-4 py-2 bg-slate-500 rounded-md border border-black" type="button">Set Budget</button>
                </div>


            </form>

        </div>
        <div className='absolute bottom-10 left-20'>
          <Link href={"/budgetdetails"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button"> View Budget</button></Link>
          </div>
        </>
    )
}

export default page
