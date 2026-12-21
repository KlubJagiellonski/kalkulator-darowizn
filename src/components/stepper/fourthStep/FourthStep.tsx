import type { DonationResult } from "../../../utils/donationResult"
import type { ValuesProps } from "../../../types/type"
import "./FourthStep.scss"
import LastStep from "./last-step/LastStep"

function FourthStep({ values, setValues, result }: ValuesProps & { result: DonationResult }) {
    if (!values.cit && !(values.pit && values.pitType)) return null

    return (
        <LastStep
            values={values}
            setValues={setValues}
            annualDonation={result.annualDonation}
            donationSum={values.pitType === "flat19" ? undefined : result.donationSum}
        />
    )
}

export default FourthStep
