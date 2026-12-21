import "./YellowResult.scss"

interface YellowResultProps {
    setStep: (step: number) => void
}

function YellowResult({ setStep }: YellowResultProps) {
    return (
        <div className="yellow-result">
            <p className="tag">BEZ ODLICZENIA</p>
            <h5 className="info">Niedobrze!</h5>
            <p className="text text-1">Rozliczający liniowy PIT są co do zasady wyłączeni z możliwości odliczania darowizn.<span> Możesz przekazać darowiznę, ale nie obniży ona Twojego podatku.</span></p>
            <div className="btns">
                <button onClick={() => { setStep(4) }} className="button button--primary button-next">Przekaż darowiznę mimo to →</button>
                <button onClick={() => setStep(1)} className="button button--ghost button-next">Zmień formę rozliczenia</button>
            </div>
        </div>
    )
}

export default YellowResult

