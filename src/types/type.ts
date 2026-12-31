export type PITType = "scale" | "flat19" | "lumpSum"
export type CITType = "cit19" | "cit9"
export type IncomePeriod = "monthly" | "yearly"
export type DonationPeriod = "monthly" | "once"

export type PreviewState = {
    step: number
    hasExampleData: boolean
    skippedSteps: number[]
}

export type AmountList = {
    options: number[]
    selected: number
    custom?: { enabled: boolean; minimum: number }
}
export type DonationAmounts = Record<DonationPeriod, AmountList>

export interface Values {
    cit: boolean,
    pit: boolean,
    pitType?: PITType,
    citType?: CITType,
    income?: number,
    socialSecurityContributions?: number
    lumpSum?: {
        rates: number[]
        threshold?: number
    }
    incomePeriod?: IncomePeriod
    amounts?: DonationAmounts
    customAmountInput?: string
    donationAmount?: number
    donationPerid?: DonationPeriod
}

export interface ValuesProps {
    values: Values
    setValues: (values: Values) => void
}