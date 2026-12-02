import axios, { AxiosError } from "axios"
import React, { useState } from "react"
import { Link, useNavigate } from "react-router"

function Register() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState(false)
    const navigate = useNavigate()

    async function handleRegister(e: React.SubmitEvent<HTMLFormElement>){
        e.preventDefault()

        try{
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/register`, {
                email,
                password
            })

            return navigate('/login')
        }
        catch(err: any | AxiosError){
            setError(true)
            console.log(err.message)
            console.log(err.response.data.message)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
                {/* ส่วนหัวของการ์ด */}
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-semibold text-slate-900">
                        สมัครสมาชิก
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        สร้างบัญชีใหม่เพื่อเริ่มต้นใช้งานระบบจองห้องประชุม
                    </p>
                </div>

                {/* แจ้งเตือนข้อผิดพลาด */}
                { error && 
                    <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                        เกิดข้อผิดพลาดในการลงทะเบียนผู้ใช้งาน
                    </div>
                }
                
                {/* ฟอร์มสมัครสมาชิก */}
                <form className="space-y-4" onSubmit={handleRegister}>
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-slate-700 mb-1.5"
                        >
                            อีเมล
                        </label>
                        <input
                            id="email"
                            type="email"
                            required
                            placeholder="name@company.com"
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-slate-700 mb-1.5"
                        >
                            รหัสผ่าน
                        </label>
                        <input
                            id="password"
                            type="password"
                            required
                            minLength={8}
                            placeholder="อย่างน้อย 8 ตัวอักษร"
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition cursor-pointer"
                        >
                            สร้างบัญชีผู้ใช้
                        </button>
                    </div>
                </form>

                {/* ลิงก์กลับไปหน้าเข้าสู่ระบบ */}
                <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
                    มีบัญชีผู้ใช้งานอยู่แล้ว?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-slate-900 hover:underline"
                    >
                        เข้าสู่ระบบ
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default Register