import './App.css';
import AudioVisualiser from "./Audio/AudioVisualisation";
import {useState} from "react";

function App() {
    const [audioEl, setAudioEl] = useState(null);

    return (
        <div className="App">
            <AudioVisualiser audioPath={"/audio-test/audiotestPiano.mp3"}/>
        </div>
    );
}


export default App;
