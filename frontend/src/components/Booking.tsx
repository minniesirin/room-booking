import { AxiosError } from "axios"
import axios from "axios"
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"
import { getToken } from "../utils/auth"
import SlotButton from "./SlotButton"

interface RoomProps {
    id: number
    name: string
    location: string
    capacity: number
    image_url: string
}

interface Slot {
    id: string
    start: string
    end: string
}

interface Booking {
    id: string
    start_time: string
    end_time: string
}

function Booking() {
    const { id } = useParams()
    const [room, setRoom] = useState<RoomProps | null>(null)
    const [date, setDate] = useState<string>(getTodayDate)
    const [bookedSlotsId, setbookedSlotsId] = useState<string[]>([])
    const [selectedSlotsId, setselectedSlotsId] = useState<string[]>([])
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    const slots = [
        { id: "09:00 - 10:00", start: "09:00", end: "10:00" },
        { id: "10:00 - 11:00", start: "10:00", end: "11:00" },
        { id: "11:00 - 12:00", start: "11:00", end: "12:00" },
        { id: "12:00 - 13:00", start: "12:00", end: "13:00" },
        { id: "13:00 - 14:00", start: "13:00", end: "14:00" },
        { id: "14:00 - 15:00", start: "14:00", end: "15:00" },
        { id: "15:00 - 16:00", start: "15:00", end: "16:00" },
        { id: "16:00 - 17:00", start: "16:00", end: "17:00" },
        { id: "17:00 - 18:00", start: "17:00", end: "18:00" },
    ]

    async function fetchRoomDetail() {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/rooms/${id}`)
            setRoom(res.data.result[0])
        }
        catch (err: any | AxiosError) {
            console.log(err.message)
            console.log(err.response.data.message)
        }
    }

    async function fetchRoomBookings() {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/booking`, {
                params: {
                    roomId: room?.id,
                    date
                },
                headers: {
                    'authorization': `Bearer ${getToken()}`
                }
            })

            const bookings = res.data.bookings

            const bookedId = slots.filter((slot: Slot) => {
                const slotStart = new Date(`${date}T${slot.start}:00+07:00`)
                const slotEnd = new Date(`${date}T${slot.end}:00+07:00`)

                return bookings.some((b: Booking) => {
                    const bStart = new Date(b.start_time)
                    const bEnd = new Date(b.end_time)
                    return bStart < slotEnd && bEnd > slotStart
                })
            }).map((slot: Slot) => slot.id)

            setbookedSlotsId(bookedId)
        }
        catch (err: any | AxiosError) {
            console.log(err.message)
            console.log(err.response.data.message)
        }
    }

    function handleChangeDate(newDate: string) {
        setDate(newDate)
        setselectedSlotsId([])
    }

    function handleToggleSlot(slotId: string) { // เลือกได้สูงสุด 2 ช่องที่ติดกัน
        setselectedSlotsId((prev: string[]) => {
            // เคยเลือกแล้ว เอาออก
            if (prev.includes(slotId)) {
                return prev.filter((id: string) => id != slotId)
            }

            // เลือกช่องนี้เป็นช่องแรก
            if (prev.length == 0) {
                return [slotId]
            }

            // เคยเลือกแล้วหนึ่งช่อง
            if (prev.length == 1) {
                const firstIndex = slots.findIndex((s) => s.id === prev[0])
                const secondIndex = slots.findIndex((s) => s.id === slotId)
                const isAdjacent = Math.abs(secondIndex - firstIndex) === 1

                // ช่องแรกกับช่องสองติดกัน
                if (isAdjacent) {
                    return [...prev, slotId].sort((a, b) => {
                        return slots.findIndex((s) => s.id === a) - slots.findIndex((s) => s.id === b)
                    })
                }

                // ไม่ติดกัน กดไม่ได้
                return prev
            }

            // เลือกครบ 2 ไปแล้ว กดไม่ได้
            return prev
        })
    }

    function getTodayDate() {
        return new Date().toLocaleDateString("en-CA", {
            timeZone: "Asia/Bangkok"
        })
    }

    function getSelectedSummary(): string {
        const selectedSlots = slots.filter((s: Slot) => selectedSlotsId.includes(s.id))

        if (!date || selectedSlots.length === 0) return "ยังไม่ได้เลือก"

        const [year, month, day] = date.split('-').map(Number)
        const localDate = new Date(year, month - 1, day)
        const dateUsFormat = new Intl.DateTimeFormat("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(localDate)

        // เวลา local
        const selectedStartTime = selectedSlots[0].start
        const selectedEndTime = selectedSlots.length > 1 ? selectedSlots[selectedSlots.length - 1].end : selectedSlots[0].end

        return `${dateUsFormat} ${selectedStartTime} - ${selectedEndTime}`
    }

    async function handleSubmitBooking() {
        const selectedSlots = slots.filter((s: Slot) => selectedSlotsId.includes(s.id))

        if (selectedSlots.length === 0) return

        // เวลา local รูปแบบ hh:mm 
        const selectedStartTime = selectedSlots[0].start
        const selectedEndTime = selectedSlots.length > 1 ? selectedSlots[selectedSlots.length - 1].end : selectedSlots[0].end

        // แปลง local เป็น date object
        const bookingStartTime = new Date(`${date}T${selectedStartTime}:00+07:00`)
        const bookingEndTime = new Date(`${date}T${selectedEndTime}:00+07:00`)

        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/booking`, {
                roomId: id,
                date: date,
                startTime: bookingStartTime,
                endTime: bookingEndTime
            }, {
                headers: {
                    'authorization': `Bearer ${getToken()}`
                }
            })

            navigate('/reservations')
        }
        catch (err: any | AxiosError) {
            console.log(err.message)
            console.log(err.response.data.message)

            const code = err.status
            console.log(code)
            if(code === 400 && err.response.data.message === "No quota left")
                setError("คุณจองครบโควตา 2 ชั่วโมงต่อวันแล้ว")
            else if(code === 401)
                setError("กรุณาล็อกอินก่อนทำการจอง")
            else if(code === 409 && err.response.data.message === "Try again")
                setError("กรุณาลองอีกครั้ง")
            else if(code === 500) setError("เกิดข้อผิดพลาดในระบบ")
            else setError("เกิดข้อผิดพลาด")
        }
    }

    useEffect(() => {
        fetchRoomDetail()
    }, [id])

    useEffect(() => {
        if (!room?.id || !date) return
        fetchRoomBookings()
    }, [room, date])

    if (!room) {
        return <div className="p-8 text-slate-500">กำลังโหลดข้อมูลห้อง...</div>;
    }

    return (
        <main className="min-h-screen w-full bg-slate-50 grid grid-cols-1 lg:grid-cols-2">
            {/* ฝั่งซ้าย: พื้นที่ใส่รูปภาพเต็มครึ่งหน้า */}
            <div className="min-h-[360px] lg:min-h-screen bg-slate-200 flex items-center justify-center text-slate-400 text-base font-medium border-b lg:border-b-0 lg:border-r border-slate-200/80 overflow-hidden">
                <img src={room.image_url} alt="" className="w-full h-full object-cover" />
            </div>

            {/* ฝั่งขวา: รายละเอียดห้องและปุ่มกดจอง */}
            <div className="bg-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                        <span className="text-sm font-medium text-slate-500">
                            รหัสห้อง #{room.id}
                        </span>
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            พร้อมใช้งาน
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                        {room.name}
                    </h1>

                    <div className="flex space-x-10 mt-6 pt-6 border-t border-slate-100 space-y-5 text-base text-slate-600">
                        <div>
                            <div className="text-sm text-slate-400">สถานที่ตั้ง</div>
                            <div className="mt-1 font-medium text-slate-900">
                                {room.location}
                            </div>
                        </div>

                        <div>
                            <div className="text-sm text-slate-400">ความจุ</div>
                            <div className="mt-1 font-medium text-slate-900">
                                {room.capacity} คน
                            </div>
                        </div>
                    </div>

                    {/* เลือกช่วงเวลา */}
                    <div className="mt-8 pt-8 border-t border-slate-100">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                            <div>
                                <div className="text-sm font-semibold text-slate-900">
                                    เลือกวันที่และช่วงเวลา
                                </div>
                                <div className="text-xs text-slate-400 mt-0.5">
                                    กดเลือกช่วงเวลาที่ต้องการจอง (ช่องละ 1 ชั่วโมง)<br />
                                    จองได้ต่อเนื่องมากที่สุด 2 ชั่วโมง
                                </div>
                            </div>

                            <input
                                type="date"
                                defaultValue={getTodayDate()}
                                onChange={(e) => handleChangeDate(e.target.value)}
                                className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-900 transition"
                            />
                        </div>

                        {/* คำอธิบายสถานะสี */}
                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300" />
                                ว่าง
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />
                                ที่เลือก
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                                ถูกจองแล้ว
                            </span>
                        </div>

                        {/* ตารางปุ่มเลือกช่วงเวลา */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {slots.map((slot: Slot) => <SlotButton key={slot.id} slot={slot} isBooked={bookedSlotsId.includes(slot.id)} isSelected={selectedSlotsId.includes(slot.id)} handleToggle={handleToggleSlot} />)}
                        </div>
                    </div>
                </div>

                { error &&
                    <div
                        role="alert"
                        className="bg-red-100 border border-red-300 text-red-800 mt-6 px-4 py-3 rounded-md text-sm"
                    >
                        {error}
                    </div>
                }

                {/* สรุปการจอง */}
                <div className="mt-10 pt-6 border-t border-slate-100 space-y-4">
                    {/* กล่องสรุป */}
                    <div className="flex items-center justify-between text-sm bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                        <span className="text-slate-500">ช่วงเวลาที่เลือก</span>
                        <span className="font-semibold text-slate-900">
                            {getSelectedSummary()}
                        </span>
                    </div>

                    {/* ปุ่มจองห้อง */}
                    <button
                        type="button"
                        onClick={handleSubmitBooking}
                        className="w-full py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-base font-medium transition cursor-pointer"
                    >
                        จองห้องนี้
                    </button>
                </div>
            </div>
        </main>
    )
}

export default Booking