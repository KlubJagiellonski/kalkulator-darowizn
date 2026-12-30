import type { DonationResult } from "../../utils/donationResult"
import { formatInputValue } from "../../utils/formatInputValues"
import { getCalculateInfo } from "../../utils/pitCalculateInfo"
import ResultDialog from "./ResultDialog"

interface ResultDetailsProps {
    open?: boolean
    setOpen: (open: boolean) => void
    result: DonationResult
}

function ResultDetails({ open = false, result, setOpen }: ResultDetailsProps) {

    const {
        annualIncome,
        annualDonation,
        deductibleAmount,
        displayedCost,
        taxCovered,
        taxForm,
        taxLabel,
        taxRate,
        donationSum
    } = result

    return (
        <ResultDialog title={`Jak obliczyliśmy ${formatInputValue(`${displayedCost}`)} zł?`} open={open} setOpen={setOpen}>
            <>

                <p className="summary">PODSUMOWANIE</p>

                <p className="calculate">
                    {formatInputValue(`${annualDonation}`)} zł darowizny −{" "}
                    {formatInputValue(`${taxCovered}`)} zł niższego podatku ={" "}
                    {formatInputValue(`${displayedCost}`)} zł realnego kosztu
                </p>

                <p className="details">
                    Forma rozliczenia: {taxForm}<br />
                    Dochód roczny: {formatInputValue(`${annualIncome}`)} zł<br />
                    Limit odliczenia: {formatInputValue(`${donationSum}`)} zł<br />
                    Kwota odliczenia: {formatInputValue(`${deductibleAmount}`)} zł<br />
                    {taxLabel}: {taxRate}%
                </p>

                <p className="text">{getCalculateInfo(result)}</p>

                <p className="legal">
                    Wyliczenie jest szacunkowe i nie stanowi porady podatkowej.
                </p>
            </>
        </ResultDialog>
    )
}

export default ResultDetails