import type { DonationResult } from "./donationResult"
import { formatInputValue } from "./formatInputValues"

const roundMoney = (amount: number) => Math.round(amount * 100) / 100

export function getCalculateInfo(result: DonationResult) {
    const {
        annualIncome,
        deductibleAmount,
        taxDeduction,
        taxRate,
        taxRates,
        taxThreshold,
    } = result

    // Ryczałt z progiem i dwiema stawkami
    if (taxRates?.length === 2 && taxThreshold !== undefined) {
        const firstIncome = Math.min(annualIncome, taxThreshold)
        const secondIncome = Math.max(0, annualIncome - taxThreshold)

        const firstDeduction = roundMoney(
            annualIncome > 0
                ? deductibleAmount * (firstIncome / annualIncome)
                : 0
        )

        const secondDeduction = roundMoney(
            annualIncome > 0
                ? deductibleAmount * (secondIncome / annualIncome)
                : 0
        )

        return (
            <>
                {formatInputValue(`${annualIncome}`)} zł −{" "}
                {formatInputValue(`${taxThreshold}`)} zł ={" "}
                {formatInputValue(`${secondIncome}`)} zł nadwyżki
                <br />

                {formatInputValue(`${deductibleAmount}`)} zł ×{" "}
                {formatInputValue(
                    `${roundMoney(annualIncome > 0 ? firstIncome / annualIncome * 100 : 0)}`
                )}% = {formatInputValue(`${firstDeduction}`)} zł
                <br />

                {formatInputValue(`${deductibleAmount}`)} zł ×{" "}
                {formatInputValue(
                    `${roundMoney(annualIncome > 0 ? secondIncome / annualIncome * 100 : 0)}`
                )}% = {formatInputValue(`${secondDeduction}`)} zł
                <br />

                {formatInputValue(`${firstDeduction}`)} zł × {taxRates[0]}% +{" "}
                {formatInputValue(`${secondDeduction}`)} zł × {taxRates[1]}% ={" "}
                {formatInputValue(`${taxDeduction}`)} zł niższego podatku
            </>
        )
    }

    // Jedna stawka podatku
    if (taxRate !== 32) {
        return (
            <>
                {formatInputValue(`${deductibleAmount}`)} zł odliczenia ×{" "}
                {taxRate}% = {formatInputValue(`${taxDeduction}`)} zł niższego podatku
            </>
        )
    }

    // Skala podatkowa 12% / 32%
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