import "../styles/TopBar.css";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM
export default function TopBar(){
    return (
        <div className="top">
            <div className="brand">
                <a href="https://www.gemtracks.com/" aria-label="Gemtracks home">
                    <img src="/Logo.svg" alt="Gemtracks Logo" />
                </a>
            </div>
            <nav id="right-menu">
            </nav>
        </div>
    );
}