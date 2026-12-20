import mongoose from "mongoose";
import connectDb from "@/db/connectDb";
 import budget from "@/app/models/budget";
export async function POST(request) {
    try {
        await connectDb()
        const body = await request.json()
        const budgetexist=await budget.findOne({userId:body.userid,category:body.category,date:body.date})
        if(!budgetexist){
        await budget.create({
            userId: body.userid,
            category: body.category,
            amount: body.amount,
            date: body.date

        })
    }else{
        await budget.findOneAndUpdate({userId:body.userid,category:body.category,date:body.date},{amount:body.amount
        })
    }
        return Response.json({
            sucess: false,
            message: "budget added successfully"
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
       
        const month=searchParams.get("month")
       
        let query={}
        if(userId){
         query={userId}
        }
      
        if(month){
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
        
        const expenses =await budget.find(query).sort({date:-1})
       
         
        return Response.json({
          success:true,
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