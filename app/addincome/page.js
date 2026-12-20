"use client"
import React from 'react'
import { useState,useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { ToastContainer, Bounce } from 'react-toastify'
import { toast } from 'react-toastify'
import Link from 'next/link'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
function Createpost() {
  

  const { data: session, status } = useSession()
    const searchparams = useSearchParams()
      const incomeid = searchparams.get("incomeid")
      const [id, setid] = useState("")
  const [form, setform] = useState({
    source: "",
    amount: "",
    date: ""
  })
    useEffect(() => {
          if (!incomeid) {
              return
          }
          const getexpense = async () => {
              setid(incomeid)
              const response = await fetch(`/api/income?id=${incomeid}`)
              const details = await response.json()
              const expenses = details.expenses
           
              setform({
                  source:expenses[0].source,
                  amount: expenses[0].amount,
                  date: expenses[0].date.slice(0,7)
                   
              }
              )
          }
          getexpense()
      }, [incomeid])
  const handlechange = async (e) => {
    setform({
      ...form,
      [e.target.name]: e.target.value
    }
    )
  }
  const handlesubmit = async () => {
    if(id){
       const response=await fetch("/api/income", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id:incomeid,
        userid: session?.user?.name,
        source: form.source,
        amount: form.amount,
        date: form.date
      })
    })
     if (response.ok) {
                    toast.success('🦄 Income Updated successfully!', {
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
              
    }else{
    const response=await fetch("/api/income", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userid: session?.user?.name,
        source: form.source,
        amount: form.amount,
        date: form.date
      })
    })
     if (response.ok) {
                    toast.success('🦄 Income added successfully!', {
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
      <form className=' bg-slate-400 rounded-md p-10 w-fit flex flex-col gap-5'>
        <h1 className='font-bold text-xl text-center'>Add Income</h1>
        <div className='flex items-center  gap-2'>
          <label htmlFor="source">source</label>
          <select value={form.source} onChange={handlechange} name="source" id="" className='border border-black px-4  py-2 rounded-md w-full'>
            <option value=""></option>
            <option value="salary">Salary</option>
            <option value="freelancing">FreeLancing</option>
            <option value="business">Business</option>
            <option value="part-time">Part-Time Job</option>
            <option value="scholarship">Scholarship</option>
            <option value="allownace">Allowance</option>
            <option value="rental">Rental Income</option>
            <option value="bank-intrest">Bank Intrest</option>
            <option value="pension">Pension</option>
            <option value="online-sales">Online Sales</option>
            <option value="content-creation">Content Creation</option>
            <option value="bonus">Bonuses</option>
            <option value="gifts">Gifts</option>
            <option value="cashack">Cashbacks</option>
            <option value="refund">Refunds</option>
            <option value="other">Other Income</option>

          </select>
        </div>
        <div className='flex  items-center gap-2'>
          <label htmlFor="amount">Amount</label>
          <input value={form.amount} onChange={handlechange} type="text" name="amount" id="" className='border-black border px-4 py-2 rounded-md w-full' />
        </div>

        <div className='flex items-center  gap-2'>
          <label htmlFor="date">Date</label>
          <input value={form.date} onChange={handlechange} type="month" name="date" id="" className='border-black px-4 py-2 rounded-md w-full' />
        </div>

        <div className='flex justify-center'>
          <button onClick={handlesubmit} className="hover:bg-white px-4 py-2 bg-slate-500 rounded-md border border-black" type="button">Add Income</button>
        </div>


      </form>
    </div>
    <div className='absolute bottom-10 left-20'>
          <Link href={"/incomedetails"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button"> View Income</button></Link>
          </div>
    </>
  )
}

export default function page(){
  return(
  <Suspense fallback={<div>Loading...</div>}>
    <Createpost/>
  </Suspense>
  )
}
