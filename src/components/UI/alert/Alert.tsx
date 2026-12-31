import "./Alert.scss"

interface AlertProps {
    title: string
    text: string
    shortText: string
    shortTitle?: string
    show?: boolean
}

function Alert({ title, text, shortText, show, shortTitle }: AlertProps) {
    return (
        <div
            className={`alert-wrapper ${show ? "open" : "close"}`}
            data-testid="alert"
            role={show ? "alert" : undefined}
            aria-hidden={!show}
            aria-atomic="true"
        >
            <div className="alert">
                <p className="alert-title">{title}</p>
                <p className="alert-title alert-title-short">{shortTitle ?? title}</p>
                <p className="alert-text">{text}</p>
                <p className="alert-short-text">{shortText}</p>
            </div>
        </div>
    )
}

export default Alert