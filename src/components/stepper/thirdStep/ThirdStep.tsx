import type { ValuesProps } from "../../../types/type"
import PitInput from "./pitInput/PitInput"

function ThirdStep({ values, setValues, taxRate }: ValuesProps & { taxRate: number }) {
    return (
        <div className="step-content">
            {
                values.pitType === "scale" &&
                <PitInput
                    hint="Przychód pomniejszony o koszty jego uzyskania. To od dochodu liczy się podatek — i to on wyznacza limit odliczenia darowizn (6% dla osób prywatnych)."
                    title="Twój roczny dochód"
                    setValues={setValues}
                    values={values}
                    taxRate={taxRate}
                    showSocialSecurityInput
                    socialSecurityTextEmpty="Podaj kwotę zapłaconych składek na ubezpieczenia społeczne."
                    socialSecurityText="Składki zostaną uwzględnione przy obliczaniu podatku."
                    info="Potrzebny wyłącznie do wyliczenia stawki i limitu 6%."
                    textEmpty="Kwota brutto, przed odliczeniem składek."
                    text="Twoja stawka podatku:" />
            }
            {
                values.pitType === "lumpSum" &&
                <PitInput
                    hint="Wszystko, co firma lub przedsiębiorca zarobił, zanim odejmiemy koszty. Przy ryczałcie podatek i limit darowizn liczą się właśnie od przychodu."
                    title="Twój roczny przychód"
                    setValues={setValues}
                    values={values}
                    taxRate={taxRate}
                    info="Przy ryczałcie limit 6% liczy się od przychodu, a nie od dochodu."
                    textEmpty="Kwota z ewidencji przychodów. Możesz ją później zmienić."
                    text="Twoja stawka ryczałtu:" />
            }
            {
                values.cit &&
                <PitInput
                    hint="Wszystko, co firma lub przedsiębiorca zarobił, zanim odejmiemy koszty. Przy ryczałcie podatek i limit darowizn liczą się właśnie od przychodu."
                    title="Roczny dochód firmy"
                    setValues={setValues}
                    values={values}
                    taxRate={taxRate}
                    info="Potrzebny wyłącznie do wyliczenia limitu 10%."
                    textEmpty="Kwota z zeznania CIT-8. Możesz ją później zmienić."
                    text="Stawka CIT:" />
            }
        </div>
    )
}

export default ThirdStep