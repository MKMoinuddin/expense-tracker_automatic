"use client"
import React from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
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
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setdata] = useState([])
  const [totalexpense, settotalexpense] = useState(0)
  const [totalincome, settotalincome] = useState(0)

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
  const currentYear = now.getFullYear()
  const [date, setdate] = useState(currentMonth)
  const [piedata, setpiedata] = useState([])
  const [bardata, setbardata] = useState([])
  const [changegraph, setchangegraph] = useState(false)
  useEffect(() => {
    if (status !== "authenticated") return
    getdata()
  }, [status, date])

  const getdata = async () => {
    const response = await fetch(`/api/income?userId=${session?.user?.name}&month=${date}`)
    const details = await response.json()
    setdata(details.expenses)
    const totalincome = details.expenses.reduce((total, income) =>
      total += Number(income.amount)
      , 0)
   
    settotalincome(totalincome)
    const budgetdata = Object.values(details.expenses.reduce((acc, budget) => {
      const source = budget.source
      if (!acc[source]) {
        acc[source] = {
          source: budget.source,
          amount: Number(budget.amount),
          fill: randomColor()

        }
      }
      return acc
    }, {}))

    setpiedata(budgetdata)
    const annualresponse = await fetch(`/api/income?userId=${session.user?.name}&year=${currentYear}`)
    const annualdetails = await annualresponse.json()
    const annualbudgetdata = Object.values(annualdetails.expenses.reduce((acc, income) => {
      const pmonth = new Date(income.date).toLocaleString("en-US", {
        month: "short",
      })
      if (!acc[pmonth]) {
        acc[pmonth] = {
          month: pmonth,
          amount: 0
        }
      }
      acc[pmonth].amount += Number(income.amount)
      return acc
    }, {})).sort((a, b) => {
      const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
      ];

      return months.indexOf(a.month) - months.indexOf(b.month);
    });
    setbardata(annualbudgetdata)
    const expenseresponse = await fetch(`/api/expenses?userId=${session?.user?.name}&month=${date}`)
    const expensedetails = await expenseresponse.json()
    const totalexpense = expensedetails.expenses.reduce((total, income) =>
      total += Number(income.amount)
      , 0)
    settotalexpense(totalexpense)

  }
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
  const randomColor = () => {
    return `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")}`;
  };
  return (
    <>
      <h1 className='text-2xl text-center  font-bold my-4 '>Income Dashboard</h1>
      <div className='flex justify-end px-8 my-5 '>
        <input type="month" value={date} onChange={(e) => { setdate(e.target.value) }} name="" id="" className='border-2 border-black p-2 ' />
      </div>
      <div className="flex justify-around my-10">
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Total Income</p>
          <p>₹ {totalincome}</p>

        </div>
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Total Expenses</p>
          <p>₹ {totalexpense}</p>

        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Remaining</p>
          <p>₹ {totalincome - totalexpense}</p>
        </div>
      </div>

      <div className="bg-black w-full h-0.5"></div>
      <div>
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
                    dataKey="amount"
                    nameKey="source"
                    // cx="50%"
                    // cy="50%"
                    outerRadius={120}
                    label={({ source, amount, percent }) =>
                      `${source}: ₹${amount} (${(percent * 100).toFixed(1)}%)`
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

                  <XAxis dataKey="amount" />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="amount"
                    name="Monthly Expenses Comparison"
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

        <table className='w-full'>
          <thead>
            <tr className='border-b'>

              <th className='px-3 py-2 text-left'>Source</th>
              <th className='px-3 py-2 text-left'>Amount</th>
              <th className='px-3 py-2 text-left'>Date</th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {data.map((d) => {
              return (
                <tr key={d._id}>

                  <td className="px-3 py-2 ">{d.source}</td>
                  <td className="px-3 py-2 ">₹{d.amount}</td>

                  <td className="px-3 py-2 ">{d.date.slice(0, 10)}</td>
                  <td className="px-3 py-2 " onClick={() => { handleedit(d._id) }}><img src="/edit.png" className='w-7 h-7' alt="" /></td>
                  <td className="px-3 py-2 " onClick={() => { handledelete(d._id) }}><img src="/delete.png" className='w-7 h-7' alt="" /></td>

                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="flex justify-center gap-5 my-5">

          <Link href={"/addincome"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Add Income</button></Link>
        </div>
      </div>
    </>
  )
}

export default page
