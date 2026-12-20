import mongoose from "mongoose";
import connectDb from "@/db/connectDb";
import income from "@/app/models/income";
export async function POST(request) {
    try {
        await connectDb()
        const body = await request.json()
        const incomeexist = await income.findOne({ userId: body.userid, source: body.source, date: body.date })
        if (!incomeexist) {
            await income.create({
                userId: body.userid,
                source: body.source,
                amount: body.amount,
                date: body.date

            })
        } else {
            await income.findOneAndUpdate({ userId: body.userid, source: body.source, date: body.date }, { amount: body.amount })
        }

        return Response.json({
            sucess: false,
            message: "income added successfully"
        })
    } catch (error) {
        return Response.json({
            success: false,
            message: "failed to add income "
        },
            { status: 500 }
        )
    }
}
export async function GET(request) {
    try {
        await connectDb()
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get("userId")
        const id=searchParams.get("id")
        const month = searchParams.get("month")
        const year = searchParams.get("year")
        let query = {}
        if (userId) {
            query = { userId }
        }
       
        if(id){
            query._id=id
        }
        if (month) {
            const now = new Date();
            const [year, monthNumber] = month.split("-");

            const startDate = new Date(
                Number(year),
                Number(monthNumber) - 1,
                1
            );

            const endDate = new Date(
                Number(year),
                Number(monthNumber),
                1
            );

            query.date = {
                $gte: startDate,
                $lt: endDate
            };
        }

        if (year) {
            const now = new Date();
            const currentYear = now.getFullYear();

            const startOfYear = new Date(currentYear, 0, 1);
            const startOfNextYear = new Date(currentYear + 1, 0, 1);

            query.date = {

                $gte: startOfYear,
                $lt: startOfNextYear

            };
        }
        
        const expenses = await income.find(query).sort({ date: -1 })

        return Response.json({
            success: true,
            expenses
        })


    } catch (error) {
        return Response.json({
            success: false,
            message: "failed to retrieve transactions"
        },
            { status: 500 }

        )
    }
}
export async function PUT(request) {
    try {
        const body = await request.json()

        await connectDb()
        const updated = await income.findOneAndUpdate(
            {
                userId: body.userid,
                _id: body.id
            },
            {

                source: body.source,
                amount: body.amount,
                date: body.date
            },
        )
        return Response.json({
            success: true
        })

    } catch (error) {
        return Response.json({
            success: false,
            message: "failed to update transaction"
        },
            { status: 500 }
        )
    }
}
export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")
        await connectDb()
        await income.findOneAndDelete(
            { _id: id }
        )
        return Response.json({
            success: true
        })
    } catch (error) {
        return Response.json({
            message: false,
            message: "failed to delete transaction"
        })
    }
}
