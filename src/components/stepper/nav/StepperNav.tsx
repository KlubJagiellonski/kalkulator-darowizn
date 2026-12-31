import type { Values } from "../../../types/type"
import { donationAmountError, incomeLimitError } from "../../../utils/donationAmounts"
import "./StepperNav.scss"

interface StepperNavProps {
    step: number
    values: Values
    setStep: (step: number) => void
}

function getNavMessage(step: number, values: Values) {
    if (step === 1 && !values.pit && !values.cit) {
        return "Wybierz, kto przekazuje darowiznę, żeby przejść dalej"
    }

    if (step === 2) {
        if (values.cit && !values.citType) {
            return "Wybierz stawkę CIT, żeby przejść dalej"
        }
        if (values.pit && !values.pitType) {
            return "Wybierz formę rozliczenia, żeby przejść dalej"
        }
        if (values.pitType === "lumpSum" && !values.lumpSum) {
            return "Wybierz stawkę ryczałtu, żeby przejść dalej"
        }
        if (values.pitType === "flat19") {
            return "Odliczenie niedostępne. Możesz wybrać „Zmień formę rozliczenia” albo „Przekaż darowiznę mimo to”"
        }
    }

    if (step === 3) {
        if (incomeLimitError(values)) return "Popraw kwotę, żeby zobaczyć swój limit"
        if (!values.income) return "Podaj kwotę, żeby zobaczyć swój limit"
    }

    if (step === 4) {
        return donationAmountError(values) ? "Popraw kwotę darowizny" : "Wszystko policzone"
    }

    return "Aby przejść dalej, wybierz przycisk „Dalej”"
}

function StepperNav({ step, setStep, values }: StepperNavProps) {
    const message = getNavMessage(step, values)

    return (
        <div className={`btns ${step === 1 ? "hide" : ""}`}>
            <div className="btn-box">
                <button
                    disabled={step === 1}
                    className="button button--ghost button-stepper"
                    onClick={() => setStep(step - 1)}
                >
                    ← Wstecz
                </button>
            </div>

            <div className="texts" aria-hidden="true">
                <p className="text active">{message}</p>
            </div>

            <div className="visually-hidden" role="status" aria-atomic="true">
                {message}
            </div>
        </div>
    )
}

export default StepperNav