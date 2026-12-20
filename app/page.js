"use client"
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import Link from "next/link";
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

export default function Home() {
   const { data: session, status } = useSession()
   const [data, setdata] = useState([])
   const [annualdata, setannualdata] = useState([])
   const [totalexpense, settotalexpense] = useState(0)
   const [piedata, setpiedata] = useState([])
   const [totalbudget, settotalbudget] = useState(0)
   const [totalincome, settotalincome] = useState(0)
   const [changegraph, setchangegraph] = useState(false)
   const [linedata, setlinedata] = useState([])
   const [currentsavings, setcurrentsavings] = useState(0)
   const [pastsavings, setpastsavings] = useState(0)
   const [change, setchange] = useState(0)
   const [combined, setcombined] = useState([])
   const now = new Date();
   const currentMonth = `${now.getFullYear()}-${String(
      now.getMonth() + 1
   ).padStart(2, "0")}`;
   const pastMonth = `${now.getFullYear()}-${String(
      now.getMonth()
   ).padStart(2, "0")}`;
   const currentYear = now.getFullYear();
   useEffect(() => {
      if (status !== "authenticated") {
         return
      }
      getdata()
      getbudgetdata()
      getincomedata()
      findpastsavings()
   }, [status, totalincome, totalbudget])
   const getdata = async () => {



      const response = await fetch(`/api/expenses?userId=${session?.user?.name}&month=${currentMonth}`)
      const details = await response.json()

      setdata(details.expenses)
      const te = details.expenses.reduce(
         (total, expense) => total + Number(expense.amount),
         0
      );
      settotalexpense(te)
      const expensedata = details.expenses





      const categorydata = Object.values(details.expenses.reduce((acc, expense) => {
         const category = expense.category
         if (!acc[category]) {
            acc[category] = {
               name: category,
               value: 0,
               fill: randomColor()
            }
         }
         acc[category].value += Number(expense.amount)
         return acc
      }, {}))
      setpiedata(categorydata)

      const annualresponse = await fetch(`/api/expenses?userId=${session?.user?.name}&year=${currentYear}`)
      const annualdetails = await annualresponse.json()

      const tempdata = Object.values(annualdetails.expenses.reduce((acc, expense) => {
         const pmonth = new Date(expense.date).toLocaleString("en-US", {
            month: "short",
         })
         if (!acc[pmonth]) {
            acc[pmonth] = {
               month: pmonth,
               expense: 0
            }
         }
         acc[pmonth].expense += Number(expense.amount)
         return acc

      }, {})).sort((a, b) => {
         const months = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
         ];

         return months.indexOf(a.month) - months.indexOf(b.month);
      });

      setannualdata(tempdata)
      const incomedata = await getincomedata()
      const combined = [
         ...expensedata.map((d) => ({
            name: d.title,
            amount: -Math.abs(d.amount),
            date: d.date,
            type: "expense"
         })),
         ...incomedata.map((d) => ({
            name: d.source,
            amount: d.amount,
            date: d.date,
            type: "income"
         }))

      ].sort((a, b) => new Date(b.date) - new Date(a.date))
      setcombined(combined)

   }
   const randomColor = () => {
      return `#${Math.floor(Math.random() * 16777215)
         .toString(16)
         .padStart(6, "0")}`;
   };
   const getbudgetdata = async () => {
      const response = await fetch(`/api/budget?userId=${session?.user?.name}&month=${currentMonth}`)
      const details = await response.json()

      const te = details.expenses.reduce(
         (total, expense) => total + Number(expense.amount),
         0
      );
      settotalbudget(te)


   }
   const getincomedata = async () => {
      const response = await fetch(`/api/income?userId=${session?.user?.name}&month=${currentMonth}`)
      const details = await response.json()

      const te = details.expenses.reduce(
         (total, expense) => total + Number(expense.amount),
         0
      );
      settotalincome(te)

      return details.expenses

   }
   const findpastsavings = async () => {
      const expenseresponse = await fetch(`/api/expenses?userId=${session?.user?.name}&month=${pastMonth}`)
      const expensedetails = await expenseresponse.json()

      const te = expensedetails.expenses.reduce(
         (total, expense) => total + Number(expense.amount),
         0
      );
      const incomeresponse = await fetch(`/api/income?userId=${session?.user?.name}&month=${pastMonth}`)
      const incomedetails = await incomeresponse.json()

      const ie = incomedetails.expenses.reduce(
         (total, expense) => total + Number(expense.amount),
         0
      );
      setpastsavings(ie - te)
      const pastsavings = ie - te
      const currentsavings = totalincome - totalexpense

      setcurrentsavings(currentsavings)
      const change = pastsavings !== 0
         ? ((currentsavings - pastsavings) / pastsavings) * 100
         : 0
      setchange(change)

   }
   return (
      <>

         <h1 className=" text-3xl text-center my-4"> Welcome {session?.user?.name}</h1>
         <div className="flex justify-around my-10">
            <div className="flex flex-col gap-3">
               <p className="text-xl font-bold">Total Expenses</p>
               <p>₹ {totalexpense}</p>
               <Link href={"/transactions"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">View Expenses</button></Link>
            </div>
            <div className="flex flex-col gap-3">
               <p className="text-xl font-bold">Total Budget</p>
               <p>₹ {totalbudget}</p>
               <Link href={"/budgetdetails"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">View Budget</button></Link>
            </div>
            <div className="flex flex-col gap-3">
               <p className="text-xl font-bold">Total Income</p>
               <p>₹ {totalincome}</p>
               <Link href={"/incomedetails"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">View Income</button></Link>
            </div>
            <div className="flex flex-col gap-3">
               <p className="text-xl font-bold">Savings</p>
               <p>₹ {totalincome - totalexpense}</p>
            </div>
         </div>
         <div className="flex justify-center my-4">
            <Link href={"/yearlyreport"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Yearly Dashboard</button></Link>
         </div>
<div className="flex justify-center my-4">
            <Link href={"/import-statement"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Import Bank Statement PDF</button></Link>
         </div>
                  <div className="flex flex-col gap-3 mx-5 items-center my-4">
            <p className="font-bold text-xl">Savings compared with last month</p>
            <p className="text-lg">{new Date(`${pastMonth}-01`).toLocaleString("en-US", {
               month: "long"
            })}:₹{pastsavings}</p>
            <p className="text-lg">{new Date(`${currentMonth}-01`).toLocaleString("en-US", {
               month: "long"
            })}:₹{totalincome - totalexpense}</p>
            <p>{pastsavings !== 0
               ? Math.abs(((currentsavings - pastsavings) / pastsavings) * 100)
               : 0}% {change > 0 ? "Improvement" : "Decrease"}</p>
         </div>
         <div className="my-4">
            <h1 className="font-bold text-xl my-4 text-center">Top Spending Categories This Month</h1>
            {[...piedata].sort((a, b) => b.value - a.value).map((d, index) => {
               return (
                  <div key={index} className="flex gap-5 justify-center  items-center">
                     <p className="text-lg w-10">{index + 1} </p>
                     <p className="font-bold text-lg w-40">{d.name}  </p>
                     <p className="text-lg w-30">{d.value} </p>
                  </div>
               )
            })}
         </div>
         <div className="bg-black w-full h-0.5"></div>
         <div className="flex">

            <div className="w-1/2 h-[400px] p-5">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={annualdata}>
                     <CartesianGrid strokeDasharray="3 3" />
                     <XAxis dataKey="month" />
                     <YAxis />
                     <Tooltip />
                     <Legend />
                     <Line dataKey="expense" type="monotone" />
                  </LineChart>
               </ResponsiveContainer>
            </div>
           {!changegraph&& <div className=' w-1/2 h-[400px] '>
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie
                        data={piedata}
                        dataKey="value"
                        nameKey="name"
                        // cx="50%"
                        // cy="50%"
                        outerRadius={120}
                        label
                     />
                     <Tooltip />
                     <Legend />
                  </PieChart>
               </ResponsiveContainer>
            </div>
}
            {changegraph&& <div className='w-1/2 p-5 h-[400px]'>
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={piedata}>
                     <CartesianGrid strokeDasharray="3 3" />

                     <XAxis dataKey="value" />

                     <YAxis />

                     <Tooltip />

                     <Legend />

                     <Bar
                        dataKey="value"
                        name="Monthly Expenses Comparison"
                        fill={randomColor()}
                     />
                  </BarChart>
               </ResponsiveContainer>
            </div>
}
            <div className="items-start px-5 py-2"  >
               <button type="button" onClick={() => { setchangegraph(!changegraph) }}><img src="/exchange.png" className="w-7 h-7" alt="" /></button>

            </div>

         </div>

         <h1 className="text-xl mx-4 my-2">Recent Transactions</h1>
         <table className="border-collapse w-auto">
            <tbody>
               {combined.map((d,index) => {
                  return (
                     <tr key={index}>
                        <td className="px-3 py-2">{d.type}</td>
                        <td className="px-3 py-2">{d.name}</td>
                        <td className="px-3 py-2">₹{d.amount}</td>
                        <td className="px-3 py-2">{d.date.slice(0, 10)}</td>

                     </tr>
                  )
               })}
            </tbody>
         </table>
         <div className="flex justify-center gap-5 my-5">

            <Link href={"/addexpense"}><button className="hover:bg-slate-200 px-4 py-2 bg-slate-500 rounded-md" type="button">Add Expense</button></Link>
         </div>
      </>
   );
}
