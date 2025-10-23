// Simple component that loads the chosen background image (hidden by default)
export default function Background({ backgroundSource, backgroundRef }) {
    return (
        <img
            src={backgroundSource}          // the selected image source
            ref={backgroundRef}             // reference passed to Export for drawing to canvas
            alt="none"
            style={{ display: "none" }}     // hidden element; used only for rendering on canvas
            onLoad={() => console.log("Background loaded")}
        />
    );
}