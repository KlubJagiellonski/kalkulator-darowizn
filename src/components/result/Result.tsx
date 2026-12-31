import { belowCustomMinimum, donationAmountError, incomeLimitError } from "../../utils/donationAmounts"
import { useElementHeight } from "../../hooks/useElementHeight"
import { formatInputValue } from "../../utils/formatInputValues"
import type { Values } from "../../types/type"
import CheckedResultWho from "./result-who/pit-result/CheckedResultWho"
import EmptyResult from "./empty-result/EmptyResult"
import "./Result.scss"
import GreenResult from "./green-result/GreenResult"
import YellowResult from "./yellow-result/YellowResult"
import CountResult from "./count-result/CountResult"
import FinishResult from "./finish-result/FinishResult"
import FinisEmptyhResult from "./finish-empty-result/FinishEmptyResult"
import type { DonationResult } from "../../utils/donationResult"

interface ResultProps {
    result: DonationResult
    step: number,
    values: Values,
    setStep: (step: number) => void
    setOpenDetails: (open: boolean) => void
}

function Result({ result, step, values, setStep, setOpenDetails }: ResultProps) {
    const { ref, height } = useElementHeight()

    const isBelowMinimum = step === 4 && belowCustomMinimum(values)
    const invalidIncome = step >= 3 && values.pitType !== "flat19" && incomeLimitError(values)
    const invalidDonation = step === 4 && donationAmountError(values)
    if (invalidIncome || invalidDonation) {
        const message = isBelowMinimum && !invalidIncome
            ? "Wpisz kwotę równą minimum lub wyższą albo wybierz jedną z podanych kwot."
            : "Popraw kwotę, żeby zobaczyć wynik."
        return (
            <div className="result" style={{ height }}>
                <div ref={ref} className="result-card result-card-8 active">
                    <EmptyResult char="zł" text={message} />
                </div>
            </div>
        )
    }

    const showFinalResult = step === 4

    const emptyResults = [
        {
            char: "%",
            text: 'Odpowiedz, czy rozliczasz się jako osoba prywatna (PIT) czy firma (CIT), a dowiesz się, z jakiego limitu odliczenia darowizn od dochodu możesz skorzystać!',
            smallText: 'Nic nie zapisujemy.',
            smallTextLonger: 'Wyliczenie zostaje na Twoim ekranie.'
        },
        {
            char: "%",
            text: 'Wybierz, w jaki sposób rozliczasz PIT. Nie każda forma pozwala odliczyć darowiznę — powiemy Ci od razu, czy Twoja pozwala.',
            smallTextLonger: 'Formę rozliczenia znajdziesz na swoim PIT za zeszły rok.'
        },
        {
            char: "%",
            text: 'Przy ryczałcie odliczenie liczy się od przychodu, a nie od dochodu. Wybierz swoją stawkę, a policzymy, ile realnie zyskasz na darowiźnie.',
            smallTextLonger: 'Limit odliczenia przy ryczałcie to również 6%.'
        },
        {
            char: "%",
            text: 'Wybierz stawkę CIT, którą stosuje Twoja firma. Od niej zależy, ile realnie zyskacie na darowiźnie.',
            smallTextLonger: 'Stawkę znajdziesz w zeznaniu CIT-8 za zeszły rok.'
        },
        {
            char: "zł",
            text: 'Podaj swój dochód, a policzymy dokładną kwotę darowizn, którą możesz odliczyć w 2026 roku.',
            smallTextLonger: 'Wyliczenie zostaje na Twoim ekranie.',
            smallText: "Nigdzie nie zapisujemy tej liczby. "
        },
        {
            char: "zł",
            text: 'Podaj swój roczny przychód, a policzymy dokładną kwotę darowizn, którą możesz odliczyć w 2026 roku.',
            smallText: "Nigdzie nie zapisujemy tej liczby."
        },
        {
            char: "zł",
            text: 'Podaj roczny dochód firmy, a policzymy dokładną kwotę darowizn, którą możecie odliczyć w 2026 roku.',
            smallText: "Nigdzie nie zapisujemy tej liczby."
        },
    ]

    const greenResults = [
        {
            btn: "Twoje dochody",
            text: "Rozliczając się na skali podatkowej możesz skorzystać z odliczenia. Przejdź dalej, by podać swoje dochody i policzyć Twój limit darowizn na 2026 rok."
        },
        {
            btn: "Twój przychód",
            text: "Ryczałt też pozwala odliczyć darowiznę — od przychodu, z limitem 6%. Przy stawce 12% każde odliczone 100 zł to 12 zł niższego podatku. Przejdź dalej, by podać swój przychód.",
        },
        {
            btn: "Dochód firmy",
            text: "Spółki rozliczające CIT mogą odliczyć darowiznę od dochodu, z limitem 10%. Przy stawce 19% każde odliczone 100 zł to 19 zł niższego podatku.",
            addText: "Przejdź dalej, by podać roczny dochód firmy."
        },
        {
            btn: "Dochód firmy",
            text: "Spółki rozliczające CIT mogą odliczyć darowiznę od dochodu, z limitem 10%. Przy stawce 9% każde odliczone 100 zł to 9 zł niższego podatku.",
            addText: "Przejdź dalej, by podać roczny dochód firmy."
        },
    ]

    const statusMessage = (() => {
        if (step === 1 && !values.pit && !values.cit) return emptyResults[0].text

        if (step === 1 && values.pit) {
            return "Wybrano rozliczenie jako osoba prywatna. Wybierz formę rozliczenia."
        }

        if (step === 1 && values.cit) {
            return "Wybrano rozliczenie jako firma. Wybierz stawkę CIT."
        }

        if (step === 2 && values.pit && !values.pitType) return emptyResults[1].text

        if (step === 2 && values.pit && values.pitType === "scale") return greenResults[0].text

        if (step === 2 && values.pit && values.pitType === "lumpSum" && !values.lumpSum) {
            return emptyResults[2].text
        }

        if (step === 2 && values.pit && values.pitType === "lumpSum" && values.lumpSum) {
            return greenResults[1].text
        }

        if (step === 2 && values.pit && values.pitType === "flat19") {
            return "Wybrano podatek liniowy."
        }

        if (step === 2 && values.cit && !values.citType) return emptyResults[3].text

        if (step === 2 && values.cit && values.citType === "cit19") return greenResults[2].text

        if (step === 2 && values.cit && values.citType === "cit9") return greenResults[3].text

        if (step === 3 && values.pit && values.pitType === "scale" && !values.income) {
            return emptyResults[4].text
        }

        if (step === 3 && values.pit && values.pitType === "lumpSum" && !values.income) {
            return emptyResults[5].text
        }

        if (step === 3 && values.cit && !values.income) return emptyResults[6].text

        if (step === 3 && values.income) {
            return `Twój limit darowizn w 2026 roku wynosi ${formatInputValue(`${result.donationSum}`)} zł. Tyle darowizn możesz przekazać, by każda z nich obniżyła kwotę podatku, który płacisz. Przejdź dalej, by sprawdzić, ile zyskasz dzięki darowiźnie na konkretną kwotę.`
        }

        if (showFinalResult) {
            if (values.pitType === "flat19") {
                return `Roczna kwota darowizny wynosi ${formatInputValue(`${result.annualDonation}`)} zł.`
            }

            return `Realnie zapłacisz ${formatInputValue(`${result.displayedCost}`)} zł z darowizny ${formatInputValue(`${result.annualDonation}`)} zł rocznie. Niższy podatek pokrywa ${formatInputValue(`${result.taxCovered}`)} zł. Kwota odliczenia wynosi ${formatInputValue(`${result.deductibleAmount}`)} zł.`
        }

        return ""
    })()

    return (
        <div className="result" style={{ height }}>
            <div
                ref={step == 1 && !values.pit && !values.cit ? ref : undefined}
                className={`result-card result-card-1 ${step == 1 && !values.pit && !values.cit ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[0]} />
            </div>

            <div
                ref={step == 1 && values.pit ? ref : undefined}
                className={`result-card result-card-2 ${step == 1 && values.pit ? "active" : ""}`}
            >
                <CheckedResultWho setStep={setStep} btn="forma rozliczenia" prec={6} />
            </div>

            <div
                ref={step == 1 && values.cit ? ref : undefined}
                className={`result-card result-card-3 ${step == 1 && values.cit ? "active" : ""}`}
            >
                <CheckedResultWho setStep={setStep} btn="stawka CIT" prec={10} />
            </div>

            <div
                ref={step == 2 && values.pit && !values.pitType ? ref : undefined}
                className={`result-card result-card-4 ${step == 2 && values.pit && !values.pitType ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[1]} />
            </div>

            <div
                ref={step == 2 && values.pit && values.pitType == "scale" ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.pit && values.pitType == "scale" ? "active" : ""}`}
            >
                <GreenResult setStep={setStep} {...greenResults[0]} />
            </div>

            <div
                ref={step == 2 && values.pit && values.pitType == "lumpSum" && !values.lumpSum ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.pit && values.pitType == "lumpSum" && !values.lumpSum ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[2]} />
            </div>

            <div
                ref={step == 2 && values.pit && values.pitType == "lumpSum" && values.lumpSum ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.pit && values.pitType == "lumpSum" && values.lumpSum ? "active" : ""}`}
            >
                <GreenResult setStep={setStep} {...greenResults[1]} />
            </div>

            <div
                ref={step == 2 && values.pit && values.pitType === "flat19" ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.pit && values.pitType == "flat19" ? "active" : ""}`}
            >
                <YellowResult setStep={setStep} />
            </div>

            <div
                ref={step == 2 && values.cit && !values.citType ? ref : undefined}
                className={`result-card result-card-6 ${step == 2 && values.cit && !values.citType ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[3]} />
            </div>

            <div
                ref={step == 2 && values.cit && values.citType == "cit19" ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.cit && values.citType == "cit19" ? "active" : ""}`}
            >
                <GreenResult setStep={setStep} {...greenResults[2]} />
            </div>

            <div
                ref={step == 2 && values.cit && values.citType == "cit9" ? ref : undefined}
                className={`result-card result-card-5 ${step == 2 && values.cit && values.citType == "cit9" ? "active" : ""}`}
            >
                <GreenResult setStep={setStep} {...greenResults[3]} />
            </div>

            <div
                ref={step == 3 && values.pit && values.pitType === "scale" && !values.income ? ref : undefined}
                className={`result-card result-card-6 ${step == 3 && values.pit && values.pitType === "scale" && !values.income ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[4]} />
            </div>

            <div
                ref={step == 3 && values.pit && values.pitType === "scale" && values.income ? ref : undefined}
                className={`result-card result-card-7 ${step == 3 && values.pit && values.pitType === "scale" && values.income ? "active" : ""}`}
            >
                <CountResult setStep={setStep} count={result.donationSum} />
            </div>

            <div
                ref={step == 3 && values.pit && values.pitType === "lumpSum" && !values.income ? ref : undefined}
                className={`result-card result-card-6 ${step == 3 && values.pit && values.pitType === "lumpSum" && !values.income ? "active" : ""}`}
            >
                <EmptyResult {...emptyResults[5]} />
            </div>

            <div
                ref={step == 3 && values.pit && values.pitType === "lumpSum" && values.income ? ref : undefined}
                className={`result-card result-card-7 ${step == 3 && values.pit && values.pitType === "lumpSum" && values.income ? "active" : ""}`}
            >
                <CountResult setStep={setStep} count={result.donationSum} />
            </div>

            <div
                ref={step == 3 && values.cit && !values.income ? ref : undefined}
                className={`result-card result-card-6 ${step == 3 && values.cit && !values.income ? "active" : ""}`}
                >
                <EmptyResult {...emptyResults[6]} />
            </div>

            <div
                ref={step == 3 && values.cit && values.income ? ref : undefined}
                className={`result-card result-card-7 ${step == 3 && values.cit && values.income ? "active" : ""}`}
            >
                <CountResult setStep={setStep} count={result.donationSum} />
            </div>

            <div
                ref={showFinalResult ? ref : undefined}
                className={`result-card result-card-7 ${showFinalResult ? "active" : ""}`}
            >
                {values.pitType === "flat19"
                    ? <FinisEmptyhResult values={values} annualDonation={result.annualDonation} setOpenDetails={setOpenDetails} />
                    : <FinishResult result={result} donationPerid={values.donationPerid} setOpenDetails={setOpenDetails} />}
            </div>

            <div className="visually-hidden" role="status" aria-atomic="true">
                {statusMessage}
            </div>
        </div>
    )
}

export default Result