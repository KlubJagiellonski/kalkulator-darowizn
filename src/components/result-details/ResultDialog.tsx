import { useEffect, useRef, useState } from "react"
import "./ResultDatils.scss"

interface ResultDialogProps {
    open?: boolean
    title: string,
    setOpen: (open: boolean) => void
    children: React.ReactNode
}

function ResultDialog({ open = false, title, setOpen, children }: ResultDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const [shown, setShown] = useState(false)
    const [closing, setClosing] = useState(false)


    useEffect(() => {
        const dialog = dialogRef.current

        if (!dialog) return

        if (open && !dialog.open) {
            setShown(false)
            setClosing(false)
            dialog.showModal()

            requestAnimationFrame(() => {
                requestAnimationFrame(() => setShown(true))
            })
        } else if (!open && dialog.open && !closing) {
            setShown(false)
            setClosing(true)
        }
    }, [open])

    const closeDialog = () => {
        setOpen(false)
    }

    return (
        <dialog
            ref={dialogRef}
            className={`result-details ${shown && !closing ? "open" : "close"}`}
            aria-labelledby="result-details-title"
            onCancel={(event) => {
                event.preventDefault()
                closeDialog()
            }}
            onClose={() => {
                setShown(false)
                setClosing(false)
                if (open) setOpen(false)
            }}
            onKeyDown={(event) => {
                if (open && !closing && event.key === "Tab") {
                    event.preventDefault()
                    dialogRef.current?.querySelector<HTMLButtonElement>(".btn-close")?.focus()
                }
            }}
        >
            <div className="cover" onClick={closeDialog} />

            <div
                className="result-details-box"
                onTransitionEnd={(event) => {
                    if (
                        event.target === event.currentTarget &&
                        event.propertyName === "transform" &&
                        closing
                    ) {
                        dialogRef.current?.close()
                    }
                }}
            >
                <div className="result-details-header">
                    <h3 id="result-details-title" className="title">
                        {title}
                    </h3>

                    <button type="button" className="btn-close" onClick={closeDialog}>
                        zamknij
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}

export default ResultDialog