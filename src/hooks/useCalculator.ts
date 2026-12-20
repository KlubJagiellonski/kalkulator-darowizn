import { useEffect, useState } from 'react'
import type { DonationAmounts, DonationPeriod, PreviewState, Values } from '../types/type'
import { back } from '../utils/back'
import { defaultAmounts } from '../utils/donationAmounts'
import { getPreviewAnswers, previewDefaults } from '../utils/previewValues'

export type CalculatorOptions = {
  preview?: {
    requestedStep?: number;
    onChange: (state: PreviewState) => void;
  };
  amounts?: DonationAmounts;
  previewPeriod?: DonationPeriod;
  onPeriodChange?: (period: DonationPeriod) => void;
}

export function useCalculator({ preview, amounts, previewPeriod, onPeriodChange }: CalculatorOptions) {
  const [step, setStep] = useState(1)
  const [answers, storeValues] = useState<Values>(() => {
    const period = previewPeriod ?? "once"
    return {
      pit: false,
      cit: false,
      incomePeriod: "yearly",
      amounts,
      donationPerid: period,
      donationAmount: (amounts?.[period] ?? defaultAmounts).selected
    }
  })
  const [openDetails, setOpenDetails] = useState(false)

  // Apply each editor request once. Local navigation can then report a new step
  // before the editor mirrors it back to the web component.
  const requestedStep = preview?.requestedStep
  const [lastRequest, setLastRequest] = useState<number>()
  const skipIncome = !answers.cit && answers.pitType === "flat19"
  if (requestedStep !== lastRequest) {
    setLastRequest(requestedStep)
    if (requestedStep && !(requestedStep === 3 && skipIncome)) {
      setStep(requestedStep)
      setOpenDetails(false)
    }
  }

  const defaults = preview ? previewDefaults(answers, step) : {}
  const hasExampleData = Object.keys(defaults).length > 0
  const values = hasExampleData ? { ...answers, ...defaults } : answers
  const notifyPreview = preview?.onChange
  useEffect(() => {
    notifyPreview?.({ step, hasExampleData, skippedSteps: skipIncome ? [3] : [] })
  }, [notifyPreview, step, skipIncome, hasExampleData])

  const period = previewPeriod ?? values.donationPerid ?? "once"
  const list = amounts?.[period] ?? defaultAmounts
  const previousList = values.amounts?.[period] ?? defaultAmounts
  const resetAmount = period !== values.donationPerid
    || list.options !== previousList.options || list.selected !== previousList.selected
    || (list.custom?.enabled === false && !!values.customAmountInput)

  // Update only the donation, keeping the current step and earlier answers.
  if (values.amounts !== amounts || resetAmount) {
    storeValues({
      ...answers, amounts, donationPerid: period,
      customAmountInput: resetAmount ? undefined : values.customAmountInput,
      donationAmount: resetAmount ? list.selected : values.donationAmount,
    })
  }

  function setValues(next: Values) {
    if (previewPeriod && next.donationPerid && next.donationPerid !== period) {
      onPeriodChange?.(next.donationPerid)
    }
    storeValues(preview ? getPreviewAnswers(answers, next, defaults) : next)
  }

  const changeStep = (newStep: number) => {
    if (preview) {
      setStep(skipIncome && newStep === 3 ? 2 : newStep)
    } else if (step > newStep) {
      back({ values, setValues, step: newStep, setStep })
    } else {
      setStep(newStep)
    }
  }

  return { step, values, setValues, changeStep, skipIncome, openDetails, setOpenDetails }
}
