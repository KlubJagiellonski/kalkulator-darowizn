import { useEffect, useState } from 'react'
import type { DonationAmounts, DonationPeriod, PreviewState, Values } from '../types/type'
import { back } from '../utils/back'
import { defaultAmounts } from '../utils/donationAmounts'
import { usePreviewAnswers } from './usePreviewAnswers'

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
  const [{ step, focusHeading }, setNavigation] = useState({ step: 1, focusHeading: false })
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

// Only react to new step requests from the editor
// so users can still navigate using the calculator buttons.
  const requestedStep = preview?.requestedStep
  const [lastRequest, setLastRequest] = useState<number>()
  const skipIncome = !answers.cit && answers.pitType === "flat19"
  if (requestedStep !== lastRequest) {
    setLastRequest(requestedStep)
    if (requestedStep && !(requestedStep === 3 && skipIncome)) {
      if (requestedStep !== step) setNavigation({ step: requestedStep, focusHeading: false })
      setOpenDetails(false)
    }
  }

  // Let users switch between one-time and monthly donations without waiting for the editor.
  const [lastPeriod, setLastPeriod] = useState(previewPeriod)
  if (previewPeriod !== lastPeriod) {
    setLastPeriod(previewPeriod)
    if (preview && previewPeriod && answers.donationPerid !== previewPeriod) {
      storeValues({ ...answers, donationPerid: previewPeriod })
    }
  }
  const period = (preview ? answers.donationPerid : previewPeriod ?? answers.donationPerid) ?? "once"
  const previewAnswers = usePreviewAnswers(answers, step, period, amounts)
  const values = preview ? previewAnswers.values : answers
  const hasExampleData = previewAnswers.hasExampleData
  const notifyPreview = preview?.onChange
  useEffect(() => {
    notifyPreview?.({ step, hasExampleData, skippedSteps: skipIncome ? [3] : [] })
  }, [notifyPreview, step, skipIncome, hasExampleData])

  const list = amounts?.[period] ?? defaultAmounts
  const previousList = values.amounts?.[period] ?? defaultAmounts
  const resetAmount = period !== values.donationPerid
    || list.options !== previousList.options || list.selected !== previousList.selected
    || (list.custom?.enabled === false && !!values.customAmountInput)

  // When donation settings change, keep the current step and previous answers.
  if (!preview && (values.amounts !== amounts || resetAmount)) {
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
    storeValues(preview ? previewAnswers.record(next) : next)
  }

  const changeStep = (newStep: number) => {
    const setStep = (step: number) => setNavigation({ step, focusHeading: true })
    if (preview) {
      setStep(skipIncome && newStep === 3 ? 2 : newStep)
    } else if (step > newStep) {
      back({ values, setValues, step: newStep, setStep })
    } else {
      setStep(newStep)
    }
  }

  return { step, focusHeading, values, setValues, changeStep, skipIncome, openDetails, setOpenDetails }
}
