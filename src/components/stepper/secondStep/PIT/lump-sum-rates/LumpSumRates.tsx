
import { type Ref } from "react"
import "./LumpSumRates.scss"
import type { Values } from "../../../../../types/type"
import Hint from "../../../../UI/hint/Hint"

interface LumpSumRates {
    isOpen: boolean
    ref: Ref<HTMLDivElement> | undefined
    values: Values
    setValues: (values: Values) => void
    showHint: boolean
    setShowHint: (showHint: boolean) => void
}

interface RateOption {
    rates: number[]
    prefix?: string
    threshold?: number
}

function LumpSumRates({ isOpen, ref, values, setValues, setShowHint, showHint }: LumpSumRates) {
    const rates: RateOption[] = [
        { rates: [2] },
        { rates: [3] },
        { rates: [5.5] },
        { rates: [8.5] },
        { rates: [8.5, 12.5], prefix: "najem", threshold: 100000 },
        { rates: [10] },
        { rates: [12] },
        { rates: [14] },
        { rates: [15] },
        { rates: [17] },
    ]

    const { lumpSum } = values

    const handleClick = (option: RateOption) => {
        setValues({
            ...values,
            lumpSum: {
                rates: option.rates,
                threshold: option.threshold
            }
        })
    }

    return (
        <div className={`lump-sum-rates ${isOpen ? "open" : "close"}`}>
            <div ref={ref} className="lump-sum-box">
                <div className="lump-sum-title-wrapper">
                    <h5 className="title">Twoja stawka ryczałtu</h5>
                    <Hint
                        active={showHint}
                        setActive={setShowHint}
                        label="informacja o stawce ryczałtu"
                    />
                </div>

                <p className="text">
                    Zależy od rodzaju działalności. Znajdziesz ją w ewidencji przychodów lub u księgowej.
                </p>

                <div className="rates">
                    {rates.map(({ rates, prefix, threshold }) => {
                        const label = `${rates.join("% / ")}%`
                        const isSelected =
                            JSON.stringify(lumpSum?.rates) === JSON.stringify(rates) &&
                            lumpSum?.threshold === threshold

                        return (
                            <button
                                aria-pressed={isSelected}
                                key={`${label}-${prefix ?? ""}`}
                                aria-label={`ryczałt ${label.replaceAll(".", ",")}${prefix ? ` (${prefix})` : ""}`}
                                onClick={() => handleClick({ rates, prefix, threshold })}
                                className={`rate button button--chip ${JSON.stringify(lumpSum?.rates) === JSON.stringify(rates) ? "active" : ""}`}
                                data-threshold={threshold}
                            >
                                {label.replaceAll(".", ",")}
                                {prefix && (
                                    <span className="rate-prefix">{prefix}</span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default LumpSumRates
