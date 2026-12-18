import { useId } from "react"
import "./Input.scss"

interface InputProps {
    value: string | number
    onChange: (value: string | number) => void
    prefix?: string
    placeholder?: string
    ariaLabel?: string
    error?: string
}

function Input({ prefix, onChange, value, placeholder, ariaLabel, error }: InputProps) {
    const errorId = useId()
    const handleChange = (e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>{
        onChange(e.target.value)
    }

    return (
        <>
            <div className="input-wrapper">
                <input
                    aria-label={ariaLabel}
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    placeholder={placeholder}
                    className="input"
                    value={value}
                    onChange={handleChange}
                />
                {prefix && <p className="prefix">{prefix}</p>}
            </div>
            {error && <p id={errorId} className="input-error" role="alert">{error}</p>}
        </>
    )
}

export default Input