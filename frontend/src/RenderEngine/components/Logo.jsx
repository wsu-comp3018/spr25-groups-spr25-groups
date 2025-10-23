// Component for loading the Gemtracks logo, used as overlay in video export
export default function Logo({ logoSource, logoRef }) {
    return (
        <img
            src={logoSource}
            ref={logoRef}
            alt="Gemtracks Logo"
            style={{ display: "none" }}     // hidden element, only drawn on the export canvas
            onLoad={() => console.log("Logo loaded")}
        />
    );
}