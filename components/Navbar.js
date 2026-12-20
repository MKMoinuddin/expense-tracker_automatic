"use client"
import React from 'react'
import Link from 'next/link'
import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { signOut } from 'next-auth/react'
const Navbar = () => {
    const {data:session,status}=useSession()
    useEffect(() => {
      
    }, [session])
    
  return (
    <div>
      <nav className='bg-slate-500 h-20 flex justify-between items-center p-4'>
        <Link href={"/"}><h1 className='font-bold text-3xl'>FinTrack</h1></Link>
        <ul className='flex gap-4'>
            {!session&&<li><Link href={"/login"}><button className='bg-white py-4 px-5 rounded-xl'>Login</button></Link></li>}
           {session&&<li><Link href={"/"}><button className='bg-white py-4 px-5 rounded-xl'>{session?.user?.name}</button></Link></li>}
           {session&&<li><Link href={"/import-statement"}><button className='bg-white py-4 px-5 rounded-xl'>Import PDF</button></Link></li>}
             {session&&<li onClick={()=>{signOut()}} ><button className='bg-white py-4 px-5 rounded-xl'>Logout</button></li>}

        </ul>
      </nav>
    </div>
  )
}

export default Navbar
