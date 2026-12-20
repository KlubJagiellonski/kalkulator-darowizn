import type { DonationResult } from "../../utils/donationResult"
import ResultDetails from "./ResultDatils"
import "./ResultDatils.scss"
import ResultDetailsEmpty from "./ResultDatilsEmpty"

interface ResultDetailProps {
    open?: boolean
    setOpen: (open: boolean) => void
    result: DonationResult
    flat: boolean
}

function ResultDetail({ open, result, flat, setOpen }: ResultDetailProps) {
    if (flat) {
        return <ResultDetailsEmpty open={open} donationAmount={result.annualDonation} setOpen={setOpen} />
    }
    if (!result.taxRate) return null
    return <ResultDetails open={open} result={result} setOpen={setOpen} />
}

export default ResultDetail
