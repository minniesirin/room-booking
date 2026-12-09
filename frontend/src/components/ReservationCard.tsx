interface ReservationCardProps {
    id: number
    room_name: string
    location: string
    date: string
    start_time: string
    end_time: string
}

function ReservationCard(props: ReservationCardProps) {
    const { id, room_name, location, date, start_time, end_time } = props

    return (
        <article className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p>
                <span className="text-xs text-slate-400">การจองหมายเลข #{id}</span>
            </p>
            <h2 className="text-lg font-semibold text-slate-900">
                {room_name}
            </h2>

            <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                <p>
                    <span className="text-slate-400">สถานที่:</span>{" "}
                    <span className="font-medium text-slate-800">{location}</span>
                </p>
                <p>
                    <span className="text-slate-400">วันที่:</span>{" "}
                    <span className="font-medium text-slate-800">{date}</span>
                </p>
                <p>
                    <span className="text-slate-400">เวลา:</span>{" "}
                    <span className="font-medium text-slate-800">{`${start_time} - ${end_time}`}</span>
                </p>
            </div>
        </article>
    )
}

export default ReservationCard