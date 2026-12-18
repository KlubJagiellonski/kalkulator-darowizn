import { useState } from 'react'
import './App.scss'
import Stepper from './components/stepper/Stepper'
import FirstStep from './components/stepper/firstStep/FirstStep'
import SecondStep from './components/stepper/secondStep/SecondStep'
import ThirdStep from './components/stepper/thirdStep/ThirdStep'
import FourthStep from './components/stepper/fourthStep/FourthStep'
import type { DonationAmounts, DonationPeriod, Values } from './types/type'
import { belowCustomMinimum, defaultAmounts } from './utils/donationAmounts'
import StepperNav from './components/stepper/nav/StepperNav'
import Result from './components/result/Result'
import { back } from './utils/back'
import ResultDetail from './components/result-details/ResultDatil'

type AppProps = {
  amounts?: DonationAmounts;
  previewPeriod?: DonationPeriod;
  onPeriodChange?: (period: DonationPeriod) => void;
  foundationName?: string;
  headerTitle?: string;
  headerDescription?: string;
};

function App({
  amounts,
  previewPeriod,
  onPeriodChange,
  foundationName = "Klub Jagielloński",
  headerTitle = "Ile naprawdę kosztuje Cię darowizna?",
  headerDescription = "Cztery pytania. Policzymy Twój limit odliczenia i pokażemy, ile z darowizny pokrywa niższy podatek.",
}: AppProps) {

  const defaultValues: Values = {
    pit: false,
    cit: false,
    incomePeriod: "yearly",
    amounts,
    donationPerid: previewPeriod ?? "once",
    donationAmount: (amounts?.[previewPeriod ?? "once"] ?? defaultAmounts).selected
  }

  const [step, setStep] = useState(1)
  const [values, storeValues] = useState(defaultValues)
  const [openDetails, setOpenDetails] = useState(false)

  const period = previewPeriod ?? values.donationPerid ?? "once"
  const list = amounts?.[period] ?? defaultAmounts
  const previousList = values.amounts?.[period] ?? defaultAmounts
  const resetAmount = period !== values.donationPerid
    || list.options !== previousList.options || list.selected !== previousList.selected
    || (list.custom?.enabled === false && !!values.customAmountInput)

  // Update only the donation, keeping the current step and earlier answers.
  if (values.amounts !== amounts || resetAmount) {
    storeValues({
      ...values, amounts, donationPerid: period,
      customAmountInput: resetAmount ? undefined : values.customAmountInput,
      donationAmount: resetAmount ? list.selected : values.donationAmount,
    })
  }

  function setValues(next: Values) {
    if (previewPeriod && next.donationPerid && next.donationPerid !== period) {
      onPeriodChange?.(next.donationPerid)
    }
    storeValues(next)
  }

  const steps = [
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
      title: values.pit && values.pitType === "scale" ? "Twój roczny dochód brutto" : "Twój roczny przychód",
      subtitle: values.cit ? "Wyznacza limit odliczenia 10%" : values.pit && values.pitType === "scale" ? "Wyznacza limit odliczenia" : "Przy ryczałcie limit liczy się od przychodu",
      name: "Dochód",
      children: <ThirdStep values={values} setValues={setValues} />,
      isValid: (!!values.income),
      isBlock: (values.pitType === "flat19")
    },
    {
      title: "Kwota darowizny",
      subtitle: "Jednorazowo albo co miesiąc",
      name: "Kwota",
      children: <FourthStep values={values} setValues={setValues} />,
      isValid: (step === 4 && !!values.donationAmount && !belowCustomMinimum(values)),
    },
  ]

  const changeStep = (newStep: number) => {
    if (step > newStep) {
      back({ values, setValues, step: newStep, setStep })
    } else {
      setStep(newStep)
    }
  }

  return (
    <div className='calculator-container'>
      <div className='calculator-wrapper'>
        <div className='header-wrapper'>
          <div className='header-box'>
            <div className='header-text'>
              {foundationName && <p className='company-name'>{foundationName}</p>}
              <h1>{headerTitle}</h1>
              <p className='text'>{headerDescription}</p>
            </div>
            <p className='header-year'>
              ROK PODATKOWY 2026
            </p>
          </div>
        </div>
        <div className='content-wrapper'>
          <div className='stepper-wrapper'>
            <Stepper step={step} items={steps} setStep={changeStep} />
            <StepperNav setValues={setValues} values={values} step={step} setStep={setStep} />
          </div>
          <Result setOpenDetails={setOpenDetails} setValues={setValues} values={values} step={step} setStep={setStep} />
        </div>
        <ResultDetail values={values} open={openDetails} setOpen={setOpenDetails}/>
      </div>
    </div>
  )
}

export default App
