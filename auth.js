import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import connectDb from "./db/connectDb";
import User from "./app/models/user"
export const { handlers, signIn, signOut, auth } = NextAuth({
    secret: process.env.AUTH_SECRET,
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET
        })


    ],
    callbacks: {
        async signIn({ user, profile, account }) {

            if (account?.provider === "google") {

                if (
                    !profile?.email_verified ||
                    !profile?.email?.endsWith("@gmail.com")
                ) {
                    return false;
                }

                await connectDb();

                const existingUser = await User.findOne({
                    email: user.email
                });

                if (!existingUser) {
                    await User.create({
                        username: user.name,
                        email: user.email,
                        pic: user.image
                    });
                }

                return true;
            }

            return true;
        }
    }
})

