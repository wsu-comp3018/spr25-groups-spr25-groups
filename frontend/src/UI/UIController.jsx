import TopBar from "./TopBar";
import Stepper from "./Stepper";
import "../styles/UIController.css"
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import Visuals from "./Visuals";
import Lyrics from "./Lyric";
import Audio from "./Audio";
import PrevNext from "./PrevNext";
import {useState} from "react";
import Export from "../RenderEngine/components/Export"
import GemtracksSidebar from "./GemtracksSidebar";
import GemtracksTopBar from "./GemtracksTopBar";

export default function UIController() {
    const [selectedBackground, setSelectedBackground] = useState(null);
    const [selectedAudio, setSelectedAudio] = useState(null);
    const [bpm, setBPM] = useState(null);
    const [selectedLyric, setSelectedLyric] = useState(null);
    const [errorArr, setErrorArr] = useState([]);

    const [transcription, setTranscription] = useState(""); 
    
    const [selectedVisualiser, setSelectedVisualiser] = useState("/visualisers/circleoutput.webm");

    const removeError = (error) => {
        setErrorArr(prev => prev.filter(err => err !== error));
    }

    return (
        <Router>
            <div className="main">
                <GemtracksTopBar/>
                <GemtracksSidebar/>
                <div className="wrap">
                    <TopBar/>
                    <p>Lyric Video Generator</p>
                    <Stepper errorArr={errorArr}/>

                    <Routes>
                        <Route path="/" element={<Visuals
                            setSelectedBackground={setSelectedBackground}
                            setVisualiserChoice={setSelectedVisualiser} isError={errorArr.includes('background')}
                            removeError={removeError}/>}/>
                        <Route path="/audio" element={<Audio setSelectedAudio={setSelectedAudio}
                                                             setTranscription={setTranscription}
                                                             setBPM={setBPM} isError={errorArr.includes('audio')}
                        removeError={removeError}/>}/>
                        <Route path="/lyrics" element={<Lyrics audioUrl={selectedAudio}
                                                               setSelectedLyric={setSelectedLyric}
                                                               backgroundUrl={selectedBackground}
                                                               transcription={transcription}/>}/>
                        <Route path="/preview" element={<Export
                            audioSource={selectedAudio}
                            lyricSource={selectedLyric}
                            backgroundSource={selectedBackground}
                            visualiserSource={selectedVisualiser}
                            setErrorArr={setErrorArr}
                            bpm={bpm}
                        />}/>
                    </Routes>
                    <PrevNext/>
                </div>
            </div>
        </Router>
    );
}
