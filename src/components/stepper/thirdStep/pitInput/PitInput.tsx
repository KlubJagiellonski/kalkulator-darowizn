
import { incomeLimitError } from "../../../../utils/donationAmounts"
import { useState } from "react"
import type { ValuesProps } from "../../../../types/type"
import Input from "../../../UI/input/Input"
import "./PitInput.scss"
import { formatInputValue } from "../../../../utils/formatInputValues"
import Toggle from "../../../UI/toggle/Toggle"
import Hint from "../../../UI/hint/Hint"
import HintMessage from "../../../UI/hint/HintMessage"

interface PitInputProps extends ValuesProps {
    taxRate: number
    info: string
    textEmpty: string
    text: string
    title: string
    hint: string
    showSocialSecurityInput?: boolean
    socialSecurityTextEmpty?: string
    socialSecurityText?: string
}

function PitInput({
    values,
    setValues,
    taxRate,
    info,
    text,
    textEmpty,
    title,
    hint,
    showSocialSecurityInput = false,
    socialSecurityTextEmpty,
    socialSecurityText
}: PitInputProps) {
    const {
        income,
        incomePeriod = "yearly",
        socialSecurityContributions
    } = values

    const [showHint, setShowHint] = useState(false)
    const [draft, setDraft] = useState<{ amount: number; text: string }>()
    const [socialSecurityDraft, setSocialSecurityDraft] = useState<{
        amount: number
        text: string
    }>()

    const value = income === undefined
        ? ""
        : formatInputValue(
            draft?.amount === income ? draft.text : income.toString()
        )

    const socialSecurityValue = socialSecurityContributions === undefined
        ? ""
        : formatInputValue(
            socialSecurityDraft?.amount === socialSecurityContributions
                ? socialSecurityDraft.text
                : socialSecurityContributions.toString()
        )

    const error = incomeLimitError(values)

    const sanitizeAmount = (value: string | number) => {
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

        return sanitized
    }

    const handleChange = (value: string | number) => {
        const sanitized = sanitizeAmount(value)
        const amount = sanitized === "" ? undefined : Number(sanitized)

        setDraft(amount === undefined ? undefined : { amount, text: sanitized })
        setValues({ ...values, income: amount })
    }

    const handleSocialSecurityChange = (value: string | number) => {
        const sanitized = sanitizeAmount(value)
        const amount = sanitized === "" ? undefined : Number(sanitized)

        setSocialSecurityDraft(
            amount === undefined ? undefined : { amount, text: sanitized }
        )

        setValues({
            ...values,
            socialSecurityContributions: amount
        })
    }

    const handleToggle = (position: "first" | "second") => {
        const period = position === "first" ? "yearly" : "monthly"

        if (period === incomePeriod) return

        const convertAmount = (amount: number | undefined) => {
            if (amount === undefined) return undefined
            return period === "yearly" ? amount * 12 : amount / 12
        }

        const newIncome = convertAmount(income)
        const newSocialSecurity = convertAmount(socialSecurityContributions)

        if (newIncome !== undefined && !error) {
            setDraft({
                amount: newIncome,
                text: newIncome.toFixed(2)
            })
        }

        if (newSocialSecurity !== undefined) {
            setSocialSecurityDraft({
                amount: newSocialSecurity,
                text: newSocialSecurity.toFixed(2)
            })
        }

        setValues({
            ...values,
            incomePeriod: period,
            income: newIncome,
            socialSecurityContributions: newSocialSecurity
        })
    }

    return (
        <div className="scale">
            <div className="title-wrapper">
                <p className="number">03</p>
                <p className="title">{title}</p>

                <Hint
                    active={showHint}
                    setActive={setShowHint}
                    label="informacja o Przychodzie"
                />

                <div className="hint-message-1">
                    <HintMessage title="Dochód" text={hint} open={showHint} />
                </div>
            </div>

            <div className="info">{info}</div>

            <Toggle
                firstItem="Rocznie"
                secondItem="Miesięcznie"
                position={incomePeriod === "yearly" ? "first" : "second"}
                setPosition={handleToggle}
            />

            <div className="scale-content">
                <div className="scale-input">
                    <Input
                        error={error}
                        ariaLabel={title}
                        value={value}
                        placeholder="np. 96 000"
                        onChange={handleChange}
                        prefix="zł"
                    />

                    <div className="hint-message-2">
                        <HintMessage title="Dochód" text={hint} open={showHint} />
                    </div>
                </div>

                <div className="scale-texts">
                    <p className={`brutto-text ${!value ? "active" : ""}`}>
                        {textEmpty}
                    </p>

                    <p className={`brutto-text brutto-text-2 ${value && !error ? "active" : ""}`}>
                        {text} {taxRate}%
                    </p>
                </div>
            </div>

            {showSocialSecurityInput && (
                <div className="scale-content">
                    <div className="scale-input">
                        <Input
                            ariaLabel="Składki na ubezpieczenia społeczne"
                            value={socialSecurityValue}
                            placeholder="np. 17 823"
                            onChange={handleSocialSecurityChange}
                            prefix="zł"
                        />
                    </div>

                    <div className="scale-texts">
                        <p className={`brutto-text ${!socialSecurityValue ? "active" : ""}`}>
                            {socialSecurityTextEmpty}
                        </p>

                        <p className={`brutto-text brutto-text-2 ${socialSecurityValue ? "active" : ""}`}>
                            {socialSecurityText}
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PitInput
