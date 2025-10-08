import "../styles/Stepper.css";
import {Link, useLocation} from "react-router-dom";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM
export default function Stepper( { current = 1 } ){
    const location = useLocation();

    const steps = [
        {text: "Visuals", url: "/visuals"}, {text: "Audio", url: "/audio"},
        {text: "Lyrics", url: "/lyrics"}, {text: "Preview", url: "/preview"},
        {text: "Export", url: "/export"}
    ];
    return (
        <div className="steps" aria-label="progress">
            {steps.map((step, i)=> (
                <Link
                to={step.url}
                key={step.text}
                className={`step ${location.pathname === step.url ? "active" : ""}`}
                >
                    <div className="dot">{i+1}</div>
                    <div className="label">{step.text}</div>
                    </Link>
            ))}
        </div>
    );
}