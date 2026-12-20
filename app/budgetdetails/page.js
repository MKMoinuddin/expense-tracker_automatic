"use client"
import React from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  LineChart,
  Line,
  Bar,
  BarChart
} from "recharts";
 
const page = () => {
  const router=useRouter()
  const { data: session, status } = useSession()
  const [expensedata, setexpensedata] = useState([])
  const [budgetdata, setbudgetdata] = useState([])
  const [finalbudget, setfinalbudget] = useState([])
  const [totalbudget, settotalbudget] = useState(0)
  const [totalexpense, settotalexpense] = useState(0)
  const [piedata, setpiedata] = useState([])
  const [changegraph, setchangegraph] = useState(false)
  const [bardata, setbardata] = useState([])
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
  const currentYear=now.getFullYear()
  const [date, setdate] = useState(currentMonth)
  useEffect(() => {
    if (status !== "authenticated") {
      return
    }
    getdata()

  }, [status, date])
  const getdata = async (e) => {
    const expenseresponse = await fetch(`/api/expenses?userId=${session?.user?.name}&month=${date}`)
    const expensedetails = await expenseresponse.json()
    const totalexpense = expensedetails.expenses.reduce((total, acc) => total += Number(acc.amount), 0)
    settotalexpense(totalexpense)
    const budgetresponse = await fetch(`/api/budget?userId=${session?.user?.name}&month=${date}`)
    const budgetdetails = await budgetresponse.json()
    const totalbudget = budgetdetails.expenses.reduce((total, acc) => total += Number(acc.amount), 0)
    settotalbudget(totalbudget)
    const budgetdata = Object.values(budgetdetails.expenses.reduce((acc, budget) => {
      const category = budget.category
      if (!acc[category]) {
        acc[category] = {
          category: category,
          value: 0,
          fill: randomColor()
        }
      }
      acc[category].value += Number(budget.amount)

      return acc

    }, {}))
    setpiedata(budgetdata)
    const annualresponse = await fetch(`/api/budget?userId=${session.user?.name}&year=${currentYear}`)
    const annualdetails = await annualresponse.json()
    const annualbudgetdata = Object.values(annualdetails.expenses.reduce((acc, budget) => {
      const pmonth = new Date(budget.date).toLocaleString("en-US", {
        month: "short",
      })
      if (!acc[pmonth]) {
        acc[pmonth] = {
          month: pmonth,
          amount: 0
        }
      }
      acc[pmonth].amount += Number(budget.amount)
      return acc
    }, {})).sort((a, b) => {
      const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
      ];

      return months.indexOf(a.month) - months.indexOf(b.month);
    });
    setbardata(annualbudgetdata)
    const expensedata = Object.values(expensedetails.expenses.reduce((acc, budget) => {
      const category = budget.category
      if (!acc[category]) {
        acc[category] = {
          category: category,
          value: 0
        }
      }
      acc[category].value += Number(budget.amount)

      return acc

    }, {}))

    setbudgetdata(budgetdata)
    setexpensedata(expensedata)
    let finalbudget = expensedata.map(item1 => {
      const item2 = budgetdata.find(item => item.category === item1.category)
      return {
        category: item1.category,
        expense: item1.value,
        budget: item2 ? item2.value : 0,
        percentage: item2 ? Number((item1.value / item2.value) * 100) : 0
    

      }
    });
    setfinalbudget(finalbudget)


  }
  const randomColor = () => {
    return `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")}`;
  };
  const handleedit = async (id) => {
    router.push(`/addincome?incomeid=${id}`)
  }
  const handledelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this expense?"
    );
    if (!confirmDelete)
      return
    const response = await fetch(`/api/income?id=${id}`,
      { method: "DELETE" }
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

      <h1 className='text-2xl text-center  font-bold my-4 '>Budget Dashboard</h1>
      <div className='flex justify-end px-8 my-5 '>
        <input type="month" value={date} onChange={(e) => { setdate(e.target.value) }} name="" id="" className='border-2 border-black p-2 ' />
      </div>
      <div className="flex justify-around my-10">
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Total Budget</p>
          <p>₹ {totalbudget}</p>

        </div>
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Total Expenses</p>
          <p>₹ {totalexpense}</p>

        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Remaining</p>
          <p>₹ {totalbudget - totalexpense}</p>
        </div>
      </div>

      <div className="bg-black w-full h-0.5"></div>
      <div className="">

         <div className=" h-100 p-5">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={bardata}>
                   <CartesianGrid strokeDasharray="3 3" />
                   <XAxis dataKey="month" />
                   <YAxis />
                   <Tooltip />
                   <Legend />
                   <Line dataKey="amount" type="monotone" />
                 </LineChart>
               </ResponsiveContainer>
             </div> 
        <div className='flex'>

          <div className={`  h-100 w-3/4 ${changegraph ? "hidden" : "visible"}`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={piedata}
                  dataKey="value"
                  nameKey="category"
                  // cx="50%"
                  // cy="50%"
                  outerRadius={120}
                  label={({ category, value, percent }) =>
                    `${category}: ₹${value} (${(percent * 100).toFixed(1)}%)`
                  }
                />
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className={` p-5 w-3/4 h-100 ${changegraph ? "visible" : "hidden"}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={piedata}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="value" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Bar
                  dataKey="value"
                  name="Monthly Budget Comparison"
                  fill={randomColor()}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className=""  >
            <button type="button" onClick={() => { setchangegraph(!changegraph) }}><img src="/exchange.png" className="w-7 h-7" alt="" /></button>

          </div>
        </div>

      </div>

      <div className='grid grid-cols-3 gap-5 p-4'>
        {finalbudget.map((d, index) => {
          return (
            <div key={index} className='flex flex-col  gap-3'>
              <div className='flex flex-col gap-2'> <p className=' text-2xl'>{d.category}</p><p> Budget: {d.budget || "Not Set Yet"}</p><p> Expense:  {d.expense}</p> <p className={d.percentage ? "visible" : "hidden"}>Spent:{d.percentage.toFixed(3)}%</p> <p>{d.budget>0?`Remaining:${d.budget-d.expense}`:""}</p> </div>
               
                <div className="w-25 h-5 border-2 border-black overflow-hidden ">
                  <div
                    className="h-full bg-slate-400 "
                    style={{ width: `${d.percentage}%` }}
                  ></div>
                </div>
                <div className={d.percentage >80 ? "visible" : "hidden"}>
                  <div className='flex gap-2 items-center'>
                  <img src="/warning.png" className={`w-7 h-7 ${(d.percentage>80&&d.percentage<100)?"visible":"hidden"}`} alt="" />
                  <p className={` ${(d.percentage>80&&d.percentage<100)?"visible":"hidden"}`} >{d.category} Budget is {d.percentage}% used</p>
                  </div>
                    <div className='flex gap-2 items-center'>
                  <img src="/alert.png" className={`w-7 h-7 ${(d.percentage>100)?"visible":"hidden"}`} alt="" />
                  <p className={` ${(d.percentage>100)?"visible":"hidden"}`} >{d.category} Budget Exceeded</p>
                  </div>

                </div>
              
              {/* <div className='flex gap-5'>
                <div>
                <img src="/edit.png" className='w-5 h-5' alt="" />
                </div>
                <div>
                  <img src="/delete.png" className='w-5 h-5' alt="" />
                </div>
              </div> */}
              <div className='flex gap-2 flex-col'>
                <button onClick={()=>{handleedit(d._id)}} className='bg-slate-500 px-4 py-2 rounded-md w-fit'>Edit the budget</button>
                <button onClick={()=>{handledelete(d._id)}} className='bg-slate-500 px-4 py-2 rounded-md w-fit'>Delete the budget</button>
              </div>
            </div>
          )
        })}


      </div>
      <div className='flex justify-center my-4'>
        <Link href={"/addbudget"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Set Budget</button></Link>
      </div>

    </>
  )
}

export default page
