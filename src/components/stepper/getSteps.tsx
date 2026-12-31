import type { DonationResult } from "../../utils/donationResult"
import type { ValuesProps } from '../../types/type'
import { donationAmountError, incomeLimitError } from '../../utils/donationAmounts'
import FirstStep from './firstStep/FirstStep'
import SecondStep from './secondStep/SecondStep'
import ThirdStep from './thirdStep/ThirdStep'
import FourthStep from './fourthStep/FourthStep'

type StepOptions = ValuesProps & {
  step: number
  skipIncome: boolean
  result: DonationResult
}

export function getSteps({ values, setValues, step, skipIncome, result }: StepOptions) {
  const isTaxScale = values.pit && values.pitType === "scale"

  return [
    {
      title: "Kto przekazuje darowiznę?",
      subtitle: "Osoba prywatna czy firma",
      name: "Kto",
      isValid: values.cit || values.pit,
      children: <FirstStep values={values} setValues={setValues} />
    },
    {
      title: values.pit ? "Forma rozliczenia PIT" : "Stawka CIT",
      subtitle: values.pit ? "Decyduje o tym, czy odliczenie jest możliwe" : "Decyduje o wysokości korzyści podatkowej",
      name: "Rozliczenie",
      isValid: !!(
        (values.cit && values.citType) ||
        (values.pit &&
          values.pitType &&
          (values.pitType !== "lumpSum" || values.lumpSum))
      ),
      children: <SecondStep values={values} setValues={setValues} />
    },
    {
      title: isTaxScale ? "Twój roczny dochód" : "Twój roczny przychód",
      subtitle: values.cit
        ? "Wyznacza limit odliczenia 10%"
        : isTaxScale
          ? "Wyznacza limit odliczenia"
          : "Przy ryczałcie limit liczy się od przychodu",
      name: "Dochód",
      children: <ThirdStep taxRate={Array.isArray(result.taxRate) ? result.taxRate[0] : result.taxRate} values={values} setValues={setValues} />,
      isValid: !!values.income && !incomeLimitError(values),
      isBlock: skipIncome
    },
    {
      title: "Kwota darowizny",
      subtitle: "Jednorazowo albo co miesiąc",
      name: "Kwota",
      children: <FourthStep result={result} values={values} setValues={setValues} />,
      isValid: step === 4 && !!values.donationAmount && !donationAmountError(values),
    },
  ]
}
