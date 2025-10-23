import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useRef, useState } from "react";

export default function RouteAwareExportButton({ exportApiRef }) {
    const { pathname } = useLocation();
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
