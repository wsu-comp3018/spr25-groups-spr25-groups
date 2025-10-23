import "../styles/Visuals.css"
import {useRef, useState} from "react";
import AIImageGenerator from "../RenderEngine/components/AIImageGenerator";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM

// visuals component
// allows users to choose a visualiser animation and background (template, upload, or ai-generated).
// manages image selection, ai generation, and background preview state.
export default function Visuals({ setVisualiserChoice, setSelectedBackground, isError, removeError }) {
    // ui and state management hooks
    const [selectedVisualiser, setSelectedVisualiser] = useState("ringfire");
    const [libraryOpen, setLibraryOpen] = useState(false);
    const [libraryTab, setLibraryTab] = useState("upload");
    const fileClickRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedTemplate, setSelectedTemplate] = useState(null);

    // ai generation state
    const [aiPrompt, setAiPrompt] = useState("");
    const [aiImage, setAiImage] = useState(null);
    const [submit, setSubmit] = useState(0);

    // handle visualiser selection
    // updates visualiser type and removes related error
    const onVisualiserClick = (id) => {
        const visualiserPaths = {
            ringfire: "/visualisers/circleoutput.webm",
            waveform: "/visualisers/waveformoutput.webm",
            equalisers: "/visualisers/equaliseroutput.webm"
        };

        setSelectedVisualiser(id);
        const path = visualiserPaths[id];

        if (path) {
            setVisualiserChoice(path);
            removeError("visuals");
        }
    };

    // toggles the background library modal visibility
    const onLibraryPanelClick = () => {
        setLibraryOpen(!libraryOpen);
    };

    // opens the hidden file input for manual upload
    const onUploadClick = () => {
        fileClickRef.current.click();
    };

    // handles file selection and creates a preview url
    const handleFile = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreview(url);
        }
    };

    // triggers ai image generation
    const onGenerate = () => {
        setSubmit((prev) => prev + 1);
    };

    // applies chosen background (either from upload or ai)
    // updates parent background state and closes modal
    const onApply = () => {
        let chosen = null;

        if (libraryTab === "upload") {
            chosen = preview;
        } else if (libraryTab === "ai") {
            chosen = aiImage;
        }

        if (chosen) {
            setSelectedTemplate(null);
            setSelectedImage(chosen);
            setSelectedBackground(chosen);
            setPreview(null);
            setAiImage(null);
            setLibraryOpen(false);
            removeError("visuals");
        } else {
            alert("please generate or upload an image first");
        }
    };

    // handles pre-defined background template selection
    const onTemplateClick = (id) => {
        const templatePaths = {
            neon: "/templates/neon.jpg",
            retro: "/templates/vhs.jpg",
            glass: "/templates/glass.jpg"
        };

        const selectedPath = templatePaths[id];
        if (selectedPath) {
            setSelectedImage(null);
            setSelectedTemplate(id);
            setSelectedBackground(selectedPath);
            removeError("background");
        }
    };

    return (
        <>
            <div className="wrap">
                {/* Visualiser choices */}
                <div className="card" style={{marginBottom: 16}}>
                    <div className="ch">
                        <b>Visualiser</b>
                        <span className="small">Choose one (click to select).</span>
                    </div>
                    <div className="ct">
                        <div className="thumb-grid" id="vizGrid">
                            {[
                                {id: "ringfire", img: "/images/Ringfire.jpg", label: "Ring Fire"},
                                {id: "waveform", img: "/images/Waveform.jpg", label: "Waveform"},
                                {id: "equalisers", img: "/images/Equalizer.jpg", label: "Equalisers"},
                            ].map((viz) => (
                                <div
                                    key={viz.id}
                                    className={`thumb ${selectedVisualiser === viz.id ? "selected" : ""}`}
                                    onClick={() => onVisualiserClick(viz.id)}
                                >
                                    <img src={viz.img} alt={viz.label}/>
                                    <span className="label">{viz.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Template choices */}
                <div className="card" style={{ marginBottom: 16 }}>
                    <div className="ch">
                        <b>Background Templates</b>
                        <span className={isError ? "small-red" : "small"}>Pick a design style or upload your own background (click to select).</span>
                    </div>
                    <div className="ct">
                        <div className="thumb-grid">
                            {[
                                { id: "neon", img: "/templates/neon.jpg", label: "Neon Pulse" },
                                { id: "retro", img: "/templates/vhs.jpg", label: "Retro VHS" },
                                { id: "glass", img: "/templates/glass.jpg", label: "Minimal Glass" },
                            ].map((template) => (
                                <div
                                    key={template.id}
                                    className={`thumb ${selectedTemplate === template.id ? "selected" : ""}`}
                                    onClick={() => onTemplateClick(template.id)}
                                >
                                    <img src={template.img} alt={template.label} />
                                    <span className="label">{template.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Background launcher + nav */}
                <div className="card-background-theme" style={{marginBottom: 16}}>
                    <div className="ch"><b>Background Theme</b></div>
                    {selectedImage && <img className="visuals-chosen-image" src={selectedImage}/>}
                    <button className={isError ? "btn-red" : "btn-blue"} id="openBg" onClick={onLibraryPanelClick}>Select an image</button>
                </div>

                {/* BACKGROUND MODAL (hidden until opened) */}
                <div className={`modal ${libraryOpen ? "open" : ""}`}
                     id="bgModal"
                     aria-hidden={!libraryOpen}
                     role="dialog"
                     aria-label="Choose Background">

                    <div className="sheet">
                        <div className="head">
                            <div className="row" style={{gap: 10}}><b>Background</b>
                                <div className="tabs" id="bgTabs">
                                    {["upload", "ai"].map((tab) => (
                                        <button
                                            key={tab}
                                            className={`tab ${libraryTab === tab ? "active" : ""}`}
                                            onClick={() => setLibraryTab(tab)}
                                        >
                                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button className="x" id="bgClose" aria-label="Close" onClick={onLibraryPanelClick}>✕
                            </button>
                        </div>
                        <div className="body">
                            {/* Upload Panel */}
                            <section className={`panel ${libraryTab === "upload" ? "active" : ""}`} id="panel-upload">

                                <div className="split">
                                    <div className="drop" id="bgDrop" onClick={onUploadClick}>
                                        Click to upload image
                                    </div>

                                    <input type="file" accept="image/*" ref={fileClickRef} style={{display: "none"}}
                                           onChange={handleFile}/>

                                    {preview && <img alt="preview image" className="preview" id="bgPreview"
                                                     src={preview}/>}
                                </div>

                            </section>

                            {/* AI Panel */}
                            <section className={`panel ${libraryTab === "ai" ? "active" : ""}`} id="panel-ai">
                                <div className="ai-row">
                                    <input type="text" id="aiPrompt"
                                           onChange={(e) => setAiPrompt(e.target.value)}
                                           placeholder="Enter prompt (e.g., dreamy neon skyline)"/>
                                    <button className="btn bP" id="btnGenerate"
                                            onClick={onGenerate}
                                    >Generate
                                    </button>
                                </div>
                                <p className="small" style={{marginTop: 8}}>Prompt on the left, <b>Generate</b> on the
                                    right — only AI UI is shown in this mode.</p>
                                {<AIImageGenerator prompt={aiPrompt} isSubmitted={submit}
                                                   setImageUrl={setAiImage}/>}
                                <div className="ai-result">
                                    {aiImage && <img src={aiImage} alt={aiPrompt} className="ai-image"/>}
                                </div>
                            </section>
                            <div className="btn-div-apply">
                                <button className="btn bP"
                                        onClick={onApply}>Apply image
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}