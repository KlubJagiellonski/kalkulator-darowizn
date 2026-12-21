import type { DonationResult } from "../../utils/donationResult"
import { formatInputValue } from "../../utils/formatInputValues"
import { getCalculateInfo } from "../../utils/pitCalculateInfo"
import "./ResultDatils.scss"

interface ResultDetailsProps {
    open?: boolean
    setOpen: (open: boolean) => void
    result: DonationResult
}

function ResultDetails({ open, result, setOpen }: ResultDetailsProps) {
    const { annualIncome, annualDonation, deductibleAmount, displayedCost, taxCovered,
        taxForm, taxLabel, taxRate, donationSum } = result

    return (
        <div className={`result-details ${open ? "open" : "close"}`}>
            <div className="cover" onClick={() => setOpen(false)}></div>
            <div className="result-details-box">
                <div className="result-details-header">
                    <h3 className="title">Jak obliczyliśmy {formatInputValue(`${displayedCost}`)} zł?</h3>
                    <button className="btn-close" onClick={() => setOpen(false)}>zamknij</button>
                </div>
                <p className="summary">PODSUMOWANIE</p>
                <p className="calculate">{formatInputValue(`${annualDonation}`)} zł darowizny − {formatInputValue(`${taxCovered}`)} zł niższego podatku = {formatInputValue(`${displayedCost}`)} zł realnego kosztu</p>
                <p className="details">
                    Forma rozliczenia: {taxForm}<br />
                    Dochód roczny: {formatInputValue(`${annualIncome}`)} zł<br />
                    Limit odliczenia: {formatInputValue(`${donationSum}`)} zł<br />
                    Kwota odliczenia: {formatInputValue(`${deductibleAmount}`)} zł<br />
                    {taxLabel}: {taxRate}%
                </p>
                <p className="text">{getCalculateInfo(result)}</p>
                <p className="legal">Wyliczenie jest szacunkowe i nie stanowi porady podatkowej.</p>
            </div>
        </div>
    )
}

export default ResultDetails
