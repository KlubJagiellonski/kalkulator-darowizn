import type { DonationResult } from "./donationResult"
import { formatInputValue } from "./formatInputValues"

export function getCalculateInfo(result: DonationResult) {
    const { annualIncome, deductibleAmount, taxDeduction, taxRate } = result
    if (taxRate !== 32) {
        return (
            <>
                {formatInputValue(`${deductibleAmount}`)} zł odliczenia × {taxRate}% ={" "}
                {formatInputValue(`${taxDeduction}`)} zł niższego podatku
            </>
        )
    }

    const incomeAboveThreshold = Math.max(
        0,
        annualIncome - 120000
    )

    const amountAt32 = Math.min(
        deductibleAmount,
        incomeAboveThreshold
    )

    const amountAt12 = Math.max(
        0,
        deductibleAmount - amountAt32
    )

    return (
        <>
            {formatInputValue(`${annualIncome}`)} zł − 120 000 zł ={" "}
            {formatInputValue(`${incomeAboveThreshold}`)} zł
            <br />

            {formatInputValue(`${deductibleAmount}`)} zł −{" "}
            {formatInputValue(`${amountAt32}`)} zł ={" "}
            {formatInputValue(`${amountAt12}`)} zł
            <br />

            {formatInputValue(`${amountAt32}`)} zł × 32% +{" "}
            {formatInputValue(`${amountAt12}`)} zł × 12% ={" "}
            {formatInputValue(`${taxDeduction}`)} zł niższego podatku
        </>
    )
}
