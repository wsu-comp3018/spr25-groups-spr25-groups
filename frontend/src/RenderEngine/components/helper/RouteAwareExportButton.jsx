import { useLocation } from "react-router-dom";

// renders the "Export Video" button only on the /preview route
export default function RouteAwareExportButton({ exportApiRef }) {
    const { pathname } = useLocation();

    // only show button on the Preview page
    if (pathname !== "/preview") return null;

    return (
        <button
            className="export-button"
            onClick={() => exportApiRef.current?.startExport()}
        >
            Export Video
        </button>
    );
}
