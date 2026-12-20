import { useState } from "react"
import type { ValuesProps } from "../../../../types/type"
import Input from "../../../UI/input/Input"
import "./PitInput.scss"
import { formatInputValue } from "../../../../utils/formatInputValues"
import Toggle from "../../../UI/toggle/Toggle"
import Hint from "../../../UI/hint/Hint"
import HintMessage from "../../../UI/hint/HintMessage"

interface PitInputProps extends ValuesProps {
    taxRate: number,
    info: string,
    textEmpty: string,
    text: string
    title: string
    hint: string
}

function PitInput({ values, setValues, taxRate, info, text, textEmpty, title, hint }: PitInputProps) {
    const { income, incomePeriod = "yearly" } = values
    const [showHint, setShowHint] = useState(false)
    // Keep the decimal point and trailing zeros while the user types.
    // Use the new income value if it changes elsewhere.
    const [draft, setDraft] = useState<{ amount: number; text: string }>()
    const value = income === undefined
        ? ""
        : formatInputValue(draft?.amount === income ? draft.text : income.toString())

    const handleToggle = (position: "first" | "second") => {
        const period = position === "first" ? "yearly" : "monthly"
        if (period === incomePeriod) return

        if (income === undefined) {
            setValues({ ...values, incomePeriod: period })
            return
        }

        const amount = period === "yearly" ? income * 12 : income / 12
        setDraft({ amount, text: amount.toFixed(2) })
        setValues({ ...values, incomePeriod: period, income: amount })
    }

    const handleChange = (value: string | number) => {
        let sanitized = `${value}`
            .replace(",", ".")
            .replace(/[^\d.]/g, "")
            .replace(/(\..*)\./g, "$1")

        if (sanitized.startsWith(".")) {
            sanitized = `0${sanitized}`
        }

        if (
            sanitized.length > 1 &&
            sanitized.startsWith("0") &&
            !sanitized.startsWith("0.")
        ) {
            sanitized = `0.${sanitized.slice(1)}`
        }

        if (sanitized.includes(".")) {
            const [integer, decimal] = sanitized.split(".")
            sanitized = `${integer}.${decimal.slice(0, 2)}`
        }

        if ((Number(sanitized) >= 100000000 && incomePeriod === "yearly") || (Number(sanitized) >= 100000000 / 12 && incomePeriod === "monthly")) {
            return
        }

        const amount = sanitized === "" ? undefined : Number(sanitized)
        setDraft(amount === undefined ? undefined : { amount, text: sanitized })
        setValues({ ...values, income: amount })
    }

    return (
        <div className="scale">
            <div className="title-wrapper">
                <p className="number">03</p>
                <p className="title">{title}</p>
                <Hint active={showHint} setActive={setShowHint} label="informacja o Przychodzie" />
                <div className="hint-message-1">
                    <HintMessage title="Dochód" text={hint} open={showHint} />
                </div>
            </div>
            <div className="info">{info}</div>
            <Toggle firstItem="Rocznie" secondItem="Miesięcznie" position={incomePeriod === "yearly" ? "first" : "second"} setPosition={handleToggle} />
            <div className="scale-content">
                <div className="scale-input">
                    <Input ariaLabel={title} value={value} placeholder="np. 96 000" onChange={handleChange} prefix="zł" />
                    <div className="hint-message-2">
                        <HintMessage title="Dochód" text={hint} open={showHint} />
                    </div>
                </div>
                <div className="scale-texts">
                    <p className={`brutto-text ${!value ? "active" : ""}`}>{textEmpty}</p>
                    <p className={`brutto-text brutto-text-2  ${value ? "active" : ""}`}>{text} {taxRate}%</p>
                </div>
            </div>
        </div>
    )
}

export default PitInput