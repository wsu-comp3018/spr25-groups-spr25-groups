import "../styles/Stepper.css";
import {Link, useLocation} from "react-router-dom";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM

// stepper component
// shows a visual progress bar of the 4-step process.
// highlights the active step and marks incomplete steps with errors.
export default function Stepper( { current = 1, errorArr } ){
    const location = useLocation();

    // list of step objects used to render the progress bar
    // each step has a label, route, and optional field name for error checking
    const steps = [
        {text: "Visuals", url: "/", field: "background"},
        {text: "Audio", url: "/audio", field: "audio"},
        {text: "Lyrics", url: "/lyrics", field: "lyrics"},
        {text: "Preview", url: "/preview", field: null}
    ];

    return (
        <div className="steps" aria-label="progress">
            {steps.map((step, i) => {
                // check if this step matches the current url
                const isActive = location.pathname === step.url;

                // check if this step has an error field listed in errorArr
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