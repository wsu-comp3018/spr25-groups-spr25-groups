import "../styles/Stepper.css";
import {Link, useLocation} from "react-router-dom";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM
export default function Stepper( { current = 1, errorArr } ){
    const location = useLocation();

    const steps = [
        {text: "Visuals", url: "/visuals", field: "visuals"},
        {text: "Audio", url: "/audio", field: "audio"},
        {text: "Lyrics", url: "/lyrics", field: "lyrics"},
        {text: "Preview", url: "/preview", field: null}
    ];

    return (
        <div className="steps" aria-label="progress">
            {steps.map((step, i) => {
                const isActive = location.pathname === step.url;
                const hasError = step.field && errorArr.includes(step.field);

                return (
                    <Link
                        to={step.url}
                        key={step.text}
                        className={`step ${isActive ? "is-active" : ""} ${hasError ? "is-error" : ""}`}
                    >
                        <div className="step-dot">{i + 1}</div>
                        <div className="step-label">{step.text}</div>
                    </Link>
                );
            })}
        </div>
    );
}