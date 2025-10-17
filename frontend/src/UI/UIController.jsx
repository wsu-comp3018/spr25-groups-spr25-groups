import TopBar from "./TopBar";
import Stepper from "./Stepper";
import "../styles/UIController.css"
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import Visuals from "./Visuals";
import Lyrics from "./Lyric";
import Preview from "./Preview";
import Audio from "./Audio";
import PrevNext from "./PrevNext";
import {useState} from "react";
import Export from "../RenderEngine/components/Export"

export default function UIController() {
    const [selectedBackground, setSelectedBackground] = useState(null);
    const [visualiserChoice, setVisualiserChoice] = useState(null);
    const [selectedAudio, setSelectedAudio] = useState(null);
    const [bpm, setBPM] = useState(null);
    const [selectedLyric, setSelectedLyric] = useState(null);

    const [transcription, setTranscription] = useState(""); 


    // hardcoded for now
    const [selectedVisualiser, setSelectedVisualiser] = useState("/visualisers/circleoutput.webm");

    return (
        <Router>
            <div className="main">
                <div className="wrap">
                    <TopBar/>
                    <p>Lyric Video Generator</p>
                    <Stepper/>

                    <Routes>
                        <Route path="/visuals" element={<Visuals
                            setSelectedBackground={setSelectedBackground}
                            visualiserChoice={visualiserChoice}/>}/>
                        <Route path="/audio" element={<Audio setSelectedAudio={setSelectedAudio}
                                                             setBPM={setBPM}
                                                             setTranscription={setTranscription}/>}/>
                        <Route path="/lyrics" element={<Lyrics audioUrl={selectedAudio}
                                                               setSelectedLyric={setSelectedLyric}
                                                               backgroundUrl={selectedBackground}
                                                               transcription={transcription}/>}/>
                        <Route path="/preview" element={<Export
                            audioSource={selectedAudio}
                            lyricSource={selectedLyric}
                            backgroundSource={selectedBackground}
                            visualiserSource={selectedVisualiser}
                        />}/>
                    </Routes>
                    <PrevNext/>
                </div>
            </div>
        </Router>
    );
}
