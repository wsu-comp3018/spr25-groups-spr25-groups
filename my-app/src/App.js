import './App.css';
import AudioVisualiser from "./Audio/AudioVisualisation";

function App() {

    return (
        <div className="App">
            <AudioVisualiser audioPath={"/audio-test/audiotestAlex.mp3"}/>
        </div>
    );
}


export default App;
