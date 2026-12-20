"use server"
import connectDb from "@/db/connectDb";
import user from "@/app/models/user";
import expense from "@/app/models/expense";

export async function POST(request) {
    try {
        await connectDb()
        const body = await request.json()
        const expenseexist = await expense.findOne({ userId: body.userid, title: body.title, category: body.category, date: body.date })
        if (!expenseexist) {
            await expense.create({
                userId: body.userid,
                title: body.title,
                amount: body.amount,
                category: body.category,
                description: body.description,
                date: new Date(body.date)
            })
        } else {
            await expense.findOneAndUpdate({ userId: body.userid, title: body.title, category: body.category, date: body.date }, {
                amount: body.amount,

                description: body.description,
                date: new Date(body.date)
            })
        }
        return Response.json({
            success: true
        })
    } catch (error) {
        return Response.json({
            success: "false",
            message: "failed to create the user"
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
        const _id = searchParams.get("id")
        const month = searchParams.get("month")
        const category = searchParams.get("category") || "all"
        const year = searchParams.get("year")
        let query = {}
        if (userId) {
            query = { userId }
        }
        if (_id) {
            query._id = _id
        }
        if (category != "all") {
            query.category = category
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
      
        const expenses = await expense.find(query).sort({ date: -1 })
     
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
        const updated = await expense.findOneAndUpdate(
            {
                userId: body.userid,
                _id: body.id
            },
            {
                title: body.title,
                amount: body.amount,
                category: body.category,
                description: body.description,
                date: new Date(body.date)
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
        await expense.findOneAndDelete(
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