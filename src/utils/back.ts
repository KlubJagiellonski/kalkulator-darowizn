import { defaultAmounts } from "./donationAmounts"
import type { ValuesProps } from "../types/type"

interface Back extends ValuesProps {
    step: number
    setStep: (step: number) => void
}

export const back = ({ step, setStep, setValues, values }: Back) => {
    let newStep = step
    if (values.pitType === "flat19" && values.pit && step === 3) {
        newStep = 2
    }

    const resetDonation = {
        ...values,
        donationPerid: "once" as const,
        donationAmount: (values.amounts?.once ?? defaultAmounts).selected,
        customAmountInput: undefined
    }

    if (newStep === 1) {
        setValues({
            ...resetDonation,
            citType: undefined,
            pitType: undefined,
            income: undefined,
            socialSecurityContributions: undefined,
            incomePeriod: "yearly",
            lumpSum: undefined
        })
    } else if (newStep === 2) {
        setValues({
            ...resetDonation,
            income: undefined,
            socialSecurityContributions: undefined,
            incomePeriod: "yearly"
        })
    } else if (newStep === 3) {
        setValues({
            ...resetDonation,
            lumpSum: values.pitType === "lumpSum" ? values.lumpSum : undefined
        })
    }

    setStep(newStep)
}