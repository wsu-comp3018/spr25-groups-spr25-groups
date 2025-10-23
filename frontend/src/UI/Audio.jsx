// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM and edited by jarrod zamora

import "../styles/Audio.css";
import {useRef, useState} from "react";

// upload component
// handles audio file selection, bpm input, and backend transcription request.
// validates audio type, updates selected audio url, and sends file to backend api for processing.
export default function Upload({ setSelectedAudio, setBPM, setTranscription }) {
    const fileClickRef = useRef(null);
    const [error, setError] = useState(null);
    const [fileName, setFileName] = useState("Choose file (MP3/WAV)");

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("audio/")) {
        setError("Please select a correct file type (audio)");
        return;
      }

      const url = URL.createObjectURL(file);
      setFileName(file.name);
      setSelectedAudio(url);

      // send to backend to get transcription
      const formData = new FormData();
      formData.append("audio", file);

      fetch("http://localhost:5000/transcribe-audio", {
        method: "POST",
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          console.log("trace: transcription result:", data.transcription);
          setTranscription(data.transcription); 
        })
        .catch((err) => {
          console.error("trace: transcription failed:", err);
          setError("transcription failed");
        });
    }
  };

  const handleUploadClick = () => {
    fileClickRef.current.click();
  };

  const handleBPM = (event) => {
        const bpm = event.target.value;
        if (bpm && (bpm <= 10 || bpm >= 200)) {
            setError("Please enter a BPM between 10 and 200");
        } else {
            setError("");
            setBPM(bpm);
        }
    }


  return (
        <>
            <div className="wrap">
                {/* Upload Card */}
                <div className="card">
                    <div className="ch">
                        <b>Upload Media</b>
                        {<div className="error">{error}</div>}
                        <span className="small">Add audio</span>
                    </div>
                    <div className="ct">
                        <div className="grid2">
                            <div className="field" id="audio-field">
                                <label htmlFor="audio-input">Audio file</label>

                                {/* Clickable drop area */}
                                <div className="upload" id="audio-drop" role="button" tabIndex={0} aria-describedby="audio-help">
                                    <span className="small" id="audio-help" onClick={handleUploadClick}>{fileName}</span>
                                </div>

                                {/* Real file input (hidden) */}
                                <input
                                    className="visually-hidden"
                                    id="audio-input"
                                    type="file"
                                    accept="audio/mpeg, audio/wav, .mp3, .wav"
                                    ref={fileClickRef}
                                    onChange={handleFile}
                                />

                                {/* Inline error region */}
                                <p className="error" id="audio-error" role="alert" aria-live="polite" hidden></p>
                            </div>

                            <div className="field">
                                <label htmlFor="bpm">BPM (optional)</label>
                                <input
                                    id="bpm"
                                    type="number"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    placeholder="e.g., 120"
                                    aria-label="Beats per minute"
                                    onChange={handleBPM}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
