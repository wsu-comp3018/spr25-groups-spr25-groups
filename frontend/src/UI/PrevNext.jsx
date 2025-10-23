import {Link, useLocation} from "react-router-dom";
import "../styles/PrevNext.css"

export default function PrevNext( {exportApiRef} ) {
    const location = useLocation();

    const steps = [
        {text: "Visuals", url: "/"}, {text: "Audio", url: "/audio"},
        {text: "Lyrics", url: "/lyrics"}, {text: "Preview", url: "/preview"}
    ];

    const isPreview = location.pathname === "/preview";

    const index = steps.findIndex(step => step.url === location.pathname);
    const prevStep = index > 0 ? steps[index - 1] : null;
    const nextStep = index < steps.length ? steps[index + 1] : null;

    return (
        <div className="prevnext-buttons">
            {prevStep && <Link to={prevStep.url} className="btn b2">Previous</Link>}
            {nextStep && <Link to={nextStep.url} className="btn bP" id="next-btn">Next</Link>}
            {isPreview && (
                <button
                    type="button"
                    className="btn bP"
                    onClick={() => exportApiRef?.current?.startExport?.()}>
                    Export
                </button>
            )}
        </div>
    );
}