"use client"
import React from 'react'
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

const page = () => {
    const { data: session, status } = useSession()
    const [data, setdata] = useState([])
    const [totalexpense, settotalexpense] = useState(0)
    const [totalincome, settotalincome] = useState(0)
    const now = new Date()

    useEffect(() => {
        if (status !== "authenticated") return
        getdata()
    }, [status])
    const getdata = async () => {
        const expenseresponse = await fetch(`/api/expenses?userId=${session?.user?.name}&year=${now.getFullYear()}`)
        const expensedetails = await expenseresponse.json()
       
        const incomeresponse = await fetch(`/api/income?userId=${session?.user?.name}&year=${now.getFullYear()}`)
        const incomedetails = await incomeresponse.json()
         
        const annualincomedata = Object.values(incomedetails.expenses.reduce((acc, income) => {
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
       
        const annualexpensedata = Object.values(expensedetails.expenses.reduce((acc, expense) => {
            const pmonth = new Date(expense.date).toLocaleString("en-US", {
                month: "short",
            })
            if (!acc[pmonth]) {
                acc[pmonth] = {
                    month: pmonth,
                    amount: 0
                }
            }
            acc[pmonth].amount += Number(expense.amount)
            return acc
        }, {})).sort((a, b) => {
            const months = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];

            return months.indexOf(a.month) - months.indexOf(b.month);
        });
        


        const finaldata = Object.values([...annualexpensedata, ...annualincomedata].reduce((acc, item) => {
          
            const month = item.month
            if (!acc[month]) {
                acc[month] = {
                    month: month,
                    income: 0,
                    expense: 0
                }
            }
            if (annualincomedata.includes(item)) {
                acc[month].income += Number(item.amount)
            }
            else {
                acc[month].expense += Number(item.amount)
            }
            return acc


        }, {})).sort((a, b) => {
            const months = [
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
            ];

            return months.indexOf(a.month) - months.indexOf(b.month);
        });
        
        setdata(finaldata)
        const totalincome=annualincomedata.reduce((total,acc)=>
            total+=Number(acc.amount),0
        )
        settotalincome(totalincome)
        const totalexpense=annualexpensedata.reduce((total,acc)=>
            total+=Number(acc.amount),0
        )
        settotalexpense(totalexpense)
    }
    const randomColor = () => {
    return `#${Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0")}`;
}

    return (
        <div>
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
          <p className="text-xl font-bold">Total Savings</p>
          <p>₹ {totalincome - totalexpense}</p>
        </div>
        </div>
          <div className="flex justify-around my-10">
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Average Income</p>
          <p>₹ {(totalincome/12).toFixed(0)}/month</p>

        </div>
        <div className="flex flex-col gap-3">
          <p className="text-xl font-bold">Average Expense</p>
          <p>₹ {(totalexpense/12).toFixed(0)}/month</p>

        </div>
        
      </div>
        <div className="bg-black w-full h-0.5"></div>
            <ResponsiveContainer width="100%" height={500}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="month" />
                    <YAxis />

                    <Tooltip />
                    <Legend />

                    <Bar
                        dataKey="income"
                        name="Income"
                        fill={randomColor()}
                    />

                    <Bar
                        dataKey="expense"
                        name="Expense"
                        fill={randomColor()}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

export default page
