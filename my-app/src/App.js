import logo from './logo.svg';
import './App.css';
import AudioUploader from "./Audio/AudioUploader";
import AudioControls from "./Audio/AudioControls";
import AudioVisualiser from "./Audio/AudioVisualiser";
import {useRef, useState} from "react";

function App() {
    const [audioEl, setAudioEl] = useState(null);

    return (
        <div className="App">
            <audio
                controls
                ref={el => setAudioEl(el)}
                src="/audio-test/Alex%20Warren%20-%20Ordinary%20(Lyrics).mp3"
            />
            <AudioVisualiser audioEl={audioEl} />
        </div>
    );
}


export default App;
