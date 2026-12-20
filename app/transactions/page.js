"use client"
import React from 'react'
import { useSession } from 'next-auth/react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ToastContainer, Bounce } from 'react-toastify'
import { toast } from 'react-toastify'
const page = () => {
  const [data, setdata] = useState([])
  const [filter, setfilter] = useState([])
  const [category, setcategory] = useState("all")
  const [searchtext, setsearchtext] = useState("")
  const [sort, setsort] = useState("")
  const [date, setdate] = useState("")
  const { data: session, status } = useSession()
  
  const router=useRouter()
  useEffect(() => {
    if(status!=="authenticated")return
    getdata()
  }, [status, category,date])
  const getdata = async () => {
    
    const response = await fetch(`/api/expenses?userId=${session?.user?.name}&month=${date}&category=${category}`)
    const details = await response.json()
  
    setdata(details.expenses)
    setfilter(details.expenses)


  }
  const handlesubmit = async (e) => {

    if (searchtext === "") {
      setfilter(data)
    }
    else {
      setfilter(data.filter(d => d.title.toLowerCase().includes(searchtext.toLowerCase())))
    }

  }
  const handlecategory = async (e) => {
    setcategory(e.target.value)
    getdata()
  }
  const handlesort = async (e) => {
    setsort(e.target.value)
    const sorted = [...data];

    if (e.target.value === "high") {
      sorted.sort((a, b) => b.amount - a.amount);
    }

    if (e.target.value === "low") {
      sorted.sort((a, b) => a.amount - b.amount);
    }

    if (e.target.value === "newest") {
      sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    if (e.target.value === "oldest") {
      sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    setfilter(sorted);
  }
  const handledate=async (e) => {
    setdate(e.target.value)
    getdata()
   
  }
  const handleedit=async (id) => {
    router.push(`/addexpense?expenseid=${id}`)
  }
  const handledelete=async (id) => {
     const confirmDelete = window.confirm(
        "Are you sure you want to delete this expense?"
    );
    if(!confirmDelete)
      return
    const response=await fetch(`/api/expenses?id=${id}`,
      {method:"DELETE"}
    )
    getdata()
      if (response.ok) {
                    toast.success('🦄 Expense Deleted successfully!', {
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
    <div>
      <h1 className='text-2xl text-center my-4'>All Transactions</h1>
      <form className='flex justify-around items-center my-4' >
        <input value={searchtext} onChange={(e) => { setsearchtext(e.target.value) }} type="text" name="title" id="" className='border border-black px-4  py-2 rounded-md w-3/4' />
        <button type="button" onClick={handlesubmit} className='px-4 py-2 bg-slate-500 rounded-md'>Search</button>
      </form>
      <div className='flex justify-around'>
        <div className='flex gap-2 items-center mx-4 my-4'>
          <p>Category:</p>
          <select value={category} onChange={handlecategory} name="category" id="" className='border border-black px-4  py-2 rounded-md w-fit'>
            <option value="all">All</option>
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
        <div className='flex gap-2 items-center mx-4 my-2'>
          <p>Type:</p>
          <select value={category} onChange={handlecategory} name="category" id="" className='border border-black px-4  py-2 rounded-md w-fit'>
            <option value="expense">Expense</option>
            <option value="income">Income</option>

          </select>
        </div>
        <div className='flex gap-2 items-center mx-4 my-2'>
          <p>Date:</p>
          {/* <select value={date} onChange={handledate} name="category" id="" className='border border-black px-4  py-2 rounded-md w-fit'>
            <option value=""></option>
            <option value="this">This month</option>
            <option value="last">Last Month</option>


          </select> */}
          <input type="month" value={date} onChange={handledate} name="" id="" className='border border-black px-4 py-2 rounded-md' />
        </div>
        <div className='flex gap-2 items-center mx-4 my-2'>
          <p>Sort:</p>
          <select value={sort} onChange={handlesort} name="category" id="" className='border border-black px-4  py-2 rounded-md w-fit'>
            <option value=""></option>
            <option value="high">High</option>
            <option value="low">Low</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>

          </select>
        </div>
      </div>
      <table className='w-full'>
        <thead>
          <tr className='border-b'>
            <th className='px-3 py-2 text-left'>Title</th>
            <th className='px-3 py-2 text-left'>Category</th>
            <th className='px-3 py-2 text-left'>Amount</th>
            <th className='px-3 py-2 text-left'>Description</th>
            <th className='px-3 py-2 text-left'>Date</th>
          </tr>
        </thead>
        <tbody className='divide-y'>
          {filter.map((d) => {
            return (
              <tr key={d._id}>
                <td className="px-3 py-2 ">{d.title}</td>
                <td className="px-3 py-2 ">{d.category}</td>
                <td className="px-3 py-2 ">₹{d.amount}</td>
                <td className="px-3 py-2 ">{d.description}</td>
                <td className="px-3 py-2 ">{d.date.slice(0, 10)}</td>
                <td className="px-3 py-2 " onClick={()=>{handleedit(d._id)}}><img src="/edit.png" className='w-7 h-7' alt="" /></td>
                <td className="px-3 py-2 " onClick={()=>{handledelete(d._id)}}><img src="/delete.png" className='w-7 h-7' alt="" /></td>

              </tr>
            )
          })}
        </tbody>
      </table>
      <div className='flex justify-center my-5'>
         <Link href={"/addexpense"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Add Expense</button></Link>
            </div>
      
    </div>
    </>
  )
}

export default page
