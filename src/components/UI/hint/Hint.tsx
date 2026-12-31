import { useId, useRef } from "react"
import "./Hint.scss"

interface HintProps {
    active: boolean
    setActive: (active: boolean) => void
    label: string
}

function Hint({ active, setActive, label }: HintProps) {
    const ref = useRef<HTMLButtonElement>(null)
    const hintId = useId()

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (e.key === "Escape" && active) {
            e.preventDefault()
            setActive(false)
        }
        if (active && e.key === "Tab") {
            e.preventDefault()
            ref.current?.focus()
        }
    }

    return (
        <button
            type="button"
            aria-label={label}
            aria-expanded={active}
            aria-describedby={active ? hintId : undefined}
            onClick={() => setActive(!active)}
            onKeyDown={handleKeyDown}
            className={`hint-wrapper ${active ? "active" : ""}`}
            ref={ref}
        >
            ?
        </button>
    )
}

export default Hint