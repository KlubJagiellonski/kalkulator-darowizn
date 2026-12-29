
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

        const firstPercentage = roundMoney(
            annualIncome > 0 ? (firstIncome / annualIncome) * 100 : 0
        )

        const secondPercentage = roundMoney(
            annualIncome > 0 ? (secondIncome / annualIncome) * 100 : 0
        )

        const hasFirstDeduction = firstDeduction > 0
        const hasSecondDeduction = secondDeduction > 0

        return (
            <>
                {secondIncome > 0 && (
                    <>
                        {formatInputValue(`${annualIncome}`)} zł −{" "}
                        {formatInputValue(`${taxThreshold}`)} zł ={" "}
                        {formatInputValue(`${secondIncome}`)} zł nadwyżki
                        <br />
                    </>
                )}

                {hasFirstDeduction && (
                    <>
                        {formatInputValue(`${deductibleAmount}`)} zł ×{" "}
                        {formatInputValue(`${firstPercentage}`)}% ={" "}
                        {formatInputValue(`${firstDeduction}`)} zł
                        <br />
                    </>
                )}

                {hasSecondDeduction && (
                    <>
                        {formatInputValue(`${deductibleAmount}`)} zł ×{" "}
                        {formatInputValue(`${secondPercentage}`)}% ={" "}
                        {formatInputValue(`${secondDeduction}`)} zł
                        <br />
                    </>
                )}

                {hasFirstDeduction && hasSecondDeduction ? (
                    <>
                        {formatInputValue(`${firstDeduction}`)} zł × {taxRates[0]}% +{" "}
                        {formatInputValue(`${secondDeduction}`)} zł × {taxRates[1]}%
                    </>
                ) : hasFirstDeduction ? (
                    <>
                        {formatInputValue(`${firstDeduction}`)} zł × {taxRates[0]}%
                    </>
                ) : (
                    <>
                        {formatInputValue(`${secondDeduction}`)} zł × {taxRates[1]}%
                    </>
                )}

                {" = "}
                {formatInputValue(`${taxDeduction}`)} zł niższego podatku
            </>
        )
    }

    if (taxRate !== 32) {
        return (
            <>
                {formatInputValue(`${deductibleAmount}`)} zł odliczenia ×{" "}
                {taxRate}% = {formatInputValue(`${taxDeduction}`)} zł niższego podatku
            </>
        )
    }

    const incomeAboveThreshold = Math.max(0, annualIncome - 120000)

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
            {incomeAboveThreshold > 0 && (
                <>
                    {formatInputValue(`${annualIncome}`)} zł − 120 000 zł ={" "}
                    {formatInputValue(`${incomeAboveThreshold}`)} zł
                    <br />
                </>
            )}

            {amountAt32 > 0 && amountAt12 > 0 && (
                <>
                    {formatInputValue(`${deductibleAmount}`)} zł −{" "}
                    {formatInputValue(`${amountAt32}`)} zł ={" "}
                    {formatInputValue(`${amountAt12}`)} zł
                    <br />
                </>
            )}

            {amountAt32 > 0 && amountAt12 > 0 ? (
                <>
                    {formatInputValue(`${amountAt32}`)} zł × 32% +{" "}
                    {formatInputValue(`${amountAt12}`)} zł × 12%
                </>
            ) : amountAt32 > 0 ? (
                <>
                    {formatInputValue(`${amountAt32}`)} zł × 32%
                </>
            ) : (
                <>
                    {formatInputValue(`${amountAt12}`)} zł × 12%
                </>
            )}

            {" = "}
            {formatInputValue(`${taxDeduction}`)} zł niższego podatku
        </>
    )
}
