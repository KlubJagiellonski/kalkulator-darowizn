import type { Result } from "./types"

const DONATION_RATE = 0.06

export const calculateForPPE2022 = (
    annualIncome: number,
    taxRates: number | number[],
    donationAmount: number,
    donationRate: number = DONATION_RATE,
    threshold?: number
): Result => {
    const donationSum = Math.round(
        countDonationForPPE(annualIncome, donationRate)
    )

    const deductibleAmount = Math.min(
        donationAmount,
        donationSum
    )

    const taxDeduction = Math.round(
        countTaxDeduction(
            annualIncome,
            deductibleAmount,
            taxRates,
            threshold
        )
    )

    return {
        donationSum,
        taxDeduction,
    }
}

const countDonationForPPE = (
    income: number,
    donationRate: number
): number => {
    return donationRate * income
}

const countTaxDeduction = (
    income: number,
    deduction: number,
    taxRates: number | number[],
    threshold?: number
): number => {
    if (typeof taxRates === "number") {
        return (deduction * taxRates) / 100
    }

    const [firstRate, secondRate] = taxRates

    if (secondRate === undefined || threshold === undefined || income <= 0) {
        return (deduction * firstRate) / 100
    }

    const firstPart = Math.min(income, threshold)
    const secondPart = Math.max(0, income - threshold)

    const firstDeduction = deduction * (firstPart / income)
    const secondDeduction = deduction * (secondPart / income)

    return (
        (firstDeduction * firstRate) / 100 +
        (secondDeduction * secondRate) / 100
    )
}