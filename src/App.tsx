import './App.scss'
import { calculateDonation } from './utils/donationResult'
import Stepper from './components/stepper/Stepper'
import { getSteps } from './components/stepper/getSteps'
import StepperNav from './components/stepper/nav/StepperNav'
import Result from './components/result/Result'
import ResultDetail from './components/result-details/ResultDatil'
import { useCalculator, type CalculatorOptions } from './hooks/useCalculator'

type AppProps = CalculatorOptions & {
  foundationName?: string;
  headerTitle?: string;
  headerDescription?: string;
};

function App({
  foundationName = "Klub Jagielloński",
  headerTitle = "Ile naprawdę kosztuje Cię darowizna?",
  headerDescription = "Cztery pytania. Policzymy Twój limit odliczenia i pokażemy, ile z darowizny pokrywa niższy podatek.",
  ...calculatorOptions
}: AppProps) {
  const { step, focusHeading, values, setValues, changeStep, skipIncome, openDetails, setOpenDetails } =
    useCalculator(calculatorOptions)
  const result = calculateDonation(values)
  const steps = getSteps({ values, setValues, step, skipIncome, result })

  return (
    <div className='calculator-container'>
      <div className='calculator-wrapper'>
        <div className='header-wrapper'>
          <div className='header-box'>
            <div className='header-text'>
              {foundationName && <p className='company-name'>{foundationName}</p>}
              <h2>{headerTitle}</h2>
              <p className='text'>{headerDescription}</p>
            </div>
            <p className='header-year'>
              ROK PODATKOWY 2026
            </p>
          </div>
        </div>
        <div className='content-wrapper'>
          <div className='stepper-wrapper'>
            <Stepper step={step} focusHeading={focusHeading} items={steps} setStep={changeStep} />
            <StepperNav values={values} step={step} setStep={changeStep} />
          </div>
          <Result result={result} setOpenDetails={setOpenDetails} values={values} step={step} setStep={changeStep} />
        </div>
        <ResultDetail result={result} flat={skipIncome} open={openDetails} setOpen={setOpenDetails}/>
      </div>
    </div>
  )
}

export default App
