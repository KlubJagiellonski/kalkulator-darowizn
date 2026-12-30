import type { Values } from "../../../types/type"
import { belowCustomMinimum } from "../../../utils/donationAmounts"
import "./StepperNav.scss"

interface StepperNavProps {
    step: number,
    values: Values
    setStep: (step: number) => void
}

function StepperNav({ step, setStep, values }: StepperNavProps) {
    const text = () => {
        if (step == 2 && values.pit && !values.pitType) {
            return 1
        } else if (step == 2 && values.pit && values.pitType === "lumpSum" && !values.lumpSum) {
            return 2
        } else if (step == 2 && values.pit && values.pitType === "flat19") {
            return 3
        } else if (step == 2 && values.cit && !values.citType) {
            return 4
        } else if (step == 4) {
            return 5
        } else if (step == 3 && !values.income) {
            return 6
        }

        return 0
    }

    const texts = [
        "Aby przejść dalej, wybierz przycisk „Dalej”",
        "Wybierz formę rozliczenia, żeby przejść dalej",
        "Wybierz stawkę ryczałtu, żeby przejść dalej",
        "Odliczenie niedostępne. Możesz wybrać „Zmień formę rozliczenia” albo „Przekaż darowiznę mimo to”",
        "Wybierz stawkę CIT, żeby przejść dalej",
        belowCustomMinimum(values)
            ? "Popraw kwotę darowizny"
            : "Wszystko policzone",
        "Podaj kwotę, żeby zobaczyć swój limit"
    ]

    const activeText = text()

    return (
        <div className={`btns ${step == 1 ? "hide" : ""}`}>
            <div className="btn-box">
                <button
                    disabled={step == 1}
                    className="button button--ghost button-stepper"
                    onClick={() => setStep(step - 1)}
                >
                    ← Wstecz
                </button>
            </div>

            <div className="texts">
                {texts.map((item, index) => (
                    <p
                        key={index}
                        className={`text text-${index < 5 ? index + 1 : 6} ${activeText === index ? "active" : ""}`}
                    >
                        {item}
                    </p>
                ))}
            </div>

            <div className="visually-hidden" role="status" aria-atomic="true">
                {texts[activeText]}
            </div>
        </div>
    )
}

export default StepperNav