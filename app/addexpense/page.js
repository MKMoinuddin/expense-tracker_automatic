"use client"
import React from 'react'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { ToastContainer, Bounce } from 'react-toastify'
import { toast } from 'react-toastify'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
function Createpost() {
    


    const { data: session, status } = useSession()
    const searchparams = useSearchParams()
    const expense_id = searchparams.get("expenseid")
    const [id, setid] = useState("")
    const [form, setform] = useState({
        title: "",
        amount: "",
        date: "",
        description: "",
        category: ""
    })
    useEffect(() => {
        if (!expense_id) {
            return
        }
        const getexpense = async () => {
         
            setid(expense_id)
            const response = await fetch(`/api/expenses?id=${expense_id}`)
            const details = await response.json()
            const expenses = details.expenses
          
            setform({
                title: expenses[0].title,
                amount: expenses[0].amount,
                date: expenses[0].date,
                description: expenses[0].description,
                category: expenses[0].category
            }
            )
        }
        getexpense()
    }, [expense_id])

    const handlechange = async (e) => {
        setform({
            ...form,
            [e.target.name]: e.target.value
        })
    }
    const handlesubmit = async () => {
        if (id) {
          const response=  await fetch("/api/expenses",
                {
                    method:"PUT",
                     headers: {
                        "Content-Type": "application/json",
                    },
                     body: JSON.stringify({
                        id:expense_id,
                        userid: session?.user?.name,
                        title: form.title,
                        amount: form.amount,
                        description: form.description,
                        date: form.date,
                        category: form.category
                    })

                }
            )
                if (response.ok) {
                toast.success('🦄 Expense Updated successfully!', {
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
        else {
            const response = await fetch("/api/expenses",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        userid: session?.user?.name,
                        title: form.title,
                        amount: form.amount,
                        description: form.description,
                        date: form.date,
                        category: form.category
                    })
                }
            )
            
            if (response.ok) {
                toast.success('🦄 Expense added successfully!', {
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
            <div className='flex justify-center my-4 '>
                <form className='bg-slate-400 rounded-xl w-full m-10 p-10 flex flex-col justify-center gap-5' >
                    <h1 className='text-2xl text-center ' >Add Your Expense</h1>
                    <div className='flex items-center justify-center gap-5'>
                        <label htmlFor="title">Title</label>
                        <input value={form.title} onChange={handlechange} type="text" name="title" id="" className='border border-black px-4  py-2 rounded-md w-3/4' />
                    </div>
                    <div className='flex items-center  justify-center gap-5'>
                        <label htmlFor="amount">Amount</label>
                        <input value={form.amount} onChange={handlechange} type="text" name="amount" id="" className='border border-black px-4  py-2 rounded-md w-3/4' />
                    </div>
                    <div className='flex items-center justify-center gap-5'>
                        <label htmlFor="description">Description</label>
                        <input type="text" onChange={handlechange} value={form.description} name="description" id="" className='border border-black px-4  py-2 rounded-md w-3/4' />
                    </div>
                    <div className='flex items-center justify-center gap-5'>
                        <label htmlFor="date">Date</label>
                        <input value={form.date} onChange={handlechange} type="date" name="date" id="" className='border border-black px-4  py-2 rounded-md w-3/4' />
                    </div>
                    <div className='flex items-center justify-center gap-5'>
                        <label htmlFor="title">Category</label>
                        <select value={form.category} onChange={handlechange} name="category" id="" className='border border-black px-4  py-2 rounded-md w-3/4'>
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
                    <div className='flex items-center justify-center gap-5'>
                        <button onClick={handlesubmit} type="button" className='px-4 py-2 bg-white rounded-xl'>Add Expense</button>
                    </div>
                </form>
            </div>
            <div className='px-36 my-2'>
             <Link href={"/transactions"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button"> View Expenses</button></Link>
             </div>
        </>
    )
}


export default function page() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <Createpost/>
        </Suspense>
    )
}



 