import { calculateForPIT2022 } from "../alghorytm/2022/pit-calculations-2022"
import { calculateForPPE2022 } from "../alghorytm/2022/ppe-calculations-2022"
import type { Values } from "../types/type"

const roundMoney = (amount: number) => Math.round(amount * 100) / 100

export function calculateDonation(values: Values) {
    const {
        income = 0,
        donationAmount = 0,
        cit,
        citType,
        pitType,
        lumpSum,
    } = values

    const annualIncome = roundMoney(
        income * (values.incomePeriod === "monthly" ? 12 : 1)
    )

    const annualSocialSecurityContributions = roundMoney(
        (values.socialSecurityContributions ?? 0) *
        (values.incomePeriod === "monthly" ? 12 : 1)
    )

    const annualDonation = roundMoney(
        donationAmount * (values.donationPerid === "monthly" ? 12 : 1)
    )

    function calculateTax() {
        if (cit) {
            const taxRate = citType === "cit19" ? 19 : 9

            return {
                taxRate,
                taxRates: undefined,
                taxThreshold: undefined,
                taxLabel: "Stawka CIT",
                taxForm: `CIT ${taxRate}%`,
                ...calculateForPPE2022(
                    annualIncome,
                    taxRate,
                    annualDonation,
                    0.1
                ),
            }
        }

        if (pitType === "lumpSum") {
            const taxRates = lumpSum?.rates ?? 0
            const threshold = lumpSum?.threshold

            return {
                taxRate: Array.isArray(taxRates)
                    ? taxRates.join("% / ")
                    : taxRates,
                taxRates: Array.isArray(taxRates) ? taxRates : undefined,
                taxThreshold: threshold,
                taxLabel: "Stawka ryczałtu",
                taxForm: `ryczałt ${Array.isArray(taxRates)
                    ? taxRates.join("% / ")
                    : taxRates
                    }%`,
                ...calculateForPPE2022(
                    annualIncome,
                    taxRates,
                    annualDonation,
                    undefined,
                    threshold
                ),
            }
        }

        if (pitType === "scale") {
            const taxableIncome = Math.max(
                0,
                annualIncome - annualSocialSecurityContributions
            )

            return {
                taxRate: taxableIncome > 120000 ? 32 : 12,
                taxRates: undefined,
                taxThreshold: undefined,
                taxLabel: "Stawka podatku",
                taxForm: "skala podatkowa",
                ...calculateForPIT2022(
                    annualIncome,
                    annualSocialSecurityContributions,
                    annualDonation
                ),
            }
        }

        return {
            taxRate: 0,
            taxRates: undefined,
            taxThreshold: undefined,
            taxLabel: "",
            taxForm: "",
            donationSum: 0,
            taxDeduction: 0,
        }
    }

    const tax = calculateTax()

    const deductibleAmount = roundMoney(
        Math.min(annualDonation, tax.donationSum)
    )

    const displayedCost = roundMoney(
        Math.max(0, annualDonation - tax.taxDeduction)
    )

    const taxCovered = roundMoney(
        annualDonation - displayedCost
    )

    return {
        ...tax,
        annualIncome,
        annualDonation,
        deductibleAmount,
        displayedCost,
        taxCovered,
    }
}

export type DonationResult = ReturnType<typeof calculateDonation>