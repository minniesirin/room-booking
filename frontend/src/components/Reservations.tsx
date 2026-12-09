import axios, { AxiosError } from "axios"
import { useEffect, useState } from "react"
import { getToken } from "../utils/auth"
import ReservationCard from "./ReservationCard"

interface Booking{
    id: number
    room_name: string
    location: string
    start_time: string
    end_time: string
}

function Reservations() {
    const [userBookings, setUserBookings] = useState<Booking[]>([])

    async function fetchUserBookings() {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/booking/me`, {
                headers: {
                    'authorization': `Bearer ${getToken()}`
                }
            })

            setUserBookings(res.data.bookings)
        }
        catch(err: any | AxiosError){
            console.log(err.message)
            console.log(err.response.data.message)
        }
    }

    useEffect(() => {
        fetchUserBookings()
    }, [])

    return (
        <main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl">
                {/* ส่วนหัวของหน้า (Page Header) */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                            การจองของฉัน
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            ตรวจสอบรายการจองห้องประชุม วันที่ และช่วงเวลาที่คุณจองไว้
                        </p>
                    </div>
                </div>

                {/* Grid สำหรับวางการ์ดประวัติการจอง */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {
                        userBookings.map((b: Booking) => {
                            // สร้าง format วันที่
                            const dateFormat = new Intl.DateTimeFormat("en-US", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                            })

                            // แปลงวันที่เป็นรูปแบบตาม format
                            const localDate = new Date(b.start_time)
                            const localDateFormatted = dateFormat.format(localDate)

                            // แปลงเวลาเป็น local string
                            const startTime = new Date(b.start_time).toLocaleTimeString("th-TH", {
                                timeZone: "Asia/Bangkok",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: false
                            })
                            const endTime = new Date(b.end_time).toLocaleTimeString("th-TH", {
                                timeZone: "Asia/Bangkok",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: false
                            })

                            return <ReservationCard key={b.id} id={b.id} room_name={b.room_name} location={b.location} date={localDateFormatted} start_time={startTime} end_time={endTime} />
                        })
                    }
                </div>
            </div>
        </main>
    )
}

export default Reservations