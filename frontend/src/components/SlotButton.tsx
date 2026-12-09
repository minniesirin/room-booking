interface Slot {
    id: string
    start: string
    end: string
}

interface SlotProps{
    slot: Slot
    isBooked: boolean
    isSelected: boolean
    handleToggle: (id: string) => void
}

function SlotButton(props: SlotProps) {
    const { slot, isBooked, isSelected, handleToggle } = props

    return (
        <button
            type="button"
            onClick={() => handleToggle(slot.id)}
            className={`py-2.5 px-3 rounded-xl border ${
                isBooked ? "border-slate-100 bg-slate-100 text-slate-400 text-left cursor-not-allowed" :
                isSelected ? "border-slate-900 bg-slate-900 text-white text-left transition cursor-pointer" :
                "border-slate-200 bg-white hover:border-slate-400 text-slate-900 text-left transition cursor-pointer"
            }`}
        >
            <div className="text-sm font-medium">{slot.id}</div>
            <div className="text-[11px] text-emerald-600 mt-0.5">
                { isBooked ? "ไม่ว่าง" : isSelected ? "เลือกแล้ว" : "ว่าง" }
            </div>
        </button>
    )
}

export default SlotButton