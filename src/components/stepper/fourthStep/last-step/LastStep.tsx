import { belowCustomMinimum, defaultAmounts } from "../../../../utils/donationAmounts"
import type { ValuesProps } from "../../../../types/type"
import { formatInputValue } from "../../../../utils/formatInputValues"
import Input from "../../../UI/input/Input"
import Toggle from "../../../UI/toggle/Toggle"
import "./LastStep.scss"
import Alert from "../../../UI/alert/Alert"

interface LastStepProps extends ValuesProps {
    donationSum?: number
    ariaLabel?: string
}

function LastStep({ values, setValues, donationSum }: LastStepProps) {
    const { options: prices, selected, custom } = values.amounts?.[values.donationPerid ?? "once"] ?? defaultAmounts

    const { donationAmount, donationPerid } = values

    const annualDonation =
        donationPerid === "monthly"
            ? (donationAmount ?? 0) * 12
            : (donationAmount ?? 0)

    const aboveLimit = Math.max(
        0,
        annualDonation - (donationSum ?? 0)
    )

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

        if ((Number(sanitized) >= 100000000)) {
            return
        }

        setValues({
            ...values,
            customAmountInput: formatInputValue(sanitized),
            donationAmount: sanitized && custom?.enabled ? Number(sanitized) : Number(sanitized) || selected
        })
    }

    const handleClick = (count: number) => {
        setValues({
            ...values,
            customAmountInput: undefined,
            donationAmount: count
        })
    }

    const handleToggle = (value: "first" | "second") => {
        const period = value === "first" ? "once" : "monthly"
        if (period === donationPerid) return
        setValues({
            ...values,
            donationPerid: period,
            customAmountInput: values.amounts ? undefined : values.customAmountInput,
            donationAmount: values.amounts?.[period].selected ?? donationAmount
        })
    }

    const formatAmount = (amount: number) => {
        return Number.isInteger(amount)
            ? formatInputValue(`${amount}`)
            : formatInputValue(amount.toFixed(2))
    }

    return (
        <div className="count-step step-content">
            <div className="title-wrapper">
                <p className="number">04</p>
                <p className="title">Ile chcesz przekazać?</p>
            </div>
            {
                donationSum === undefined &&
                < Alert
                    shortText="Przy PIT liniowym pokazujemy pełny koszt. Wsparcie nadal ma sens."
                    shortTitle="Darowizna nie obniży Twojego podatku"
                    show={!!aboveLimit && !belowCustomMinimum(values)}
                    title={`Przy PIT liniowym darowizna nie obniża podatku`}
                    text={`Pokazujemy pełny koszt. Wsparcie nadal ma sens — tylko bez korzyści podatkowej.`}
                />
            }
            <Toggle firstItem="Jednorazowo" secondItem="Co miesiąc" position={donationPerid === "once" ? "first" : "second"} setPosition={handleToggle} />
            <div className="prices">
                {
                    prices.map(count => <button onClick={() => handleClick(count)} key={count} className={`price-btn ${!values.customAmountInput && donationAmount === count ? "active" : ""}`}>{count} zł</button>)
                }
                {custom?.enabled !== false && (
                    <div className="count-input">
                        <Input
                            ariaLabel="Kwota darowizny w złotych"
                            onChange={handleChange}
                            value={values.customAmountInput ?? ""}
                            placeholder="własna kwota"
                            prefix="zł"
                            error={custom && belowCustomMinimum(values)
                                ? `Minimalna kwota darowizny to ${formatAmount(custom.minimum)} zł.`
                                : undefined}
                        />
                    </div>
                )}
            </div>
            {
                donationSum !== undefined &&
                < Alert
                    shortText="Nadwyżka trafi do organizacji, ale nie obniży podatku."
                    show={!!aboveLimit && !belowCustomMinimum(values)}
                    title={`Powyżej limitu odliczenia o ${formatAmount(aboveLimit)} zł`}
                    text={`Odliczysz maksymalnie ${formatInputValue(`${donationSum}`)} zł rocznie. Nadwyżka nadal trafia do organizacji — po prostu nie obniża podatku.`}
                />
            }
        </div>
    )
}

export default LastStep