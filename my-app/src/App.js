import './App.css';
import RenderEngine from "./RenderEngine/RenderEngine";

function App() {

    return (
        <div className="App">
            <RenderEngine audioSource="/audio-test/willowWait.mp3" lyricsSource="/lyrics/wait-a-minute.lrc"
                          visualiserSource="/visualisers/visualiser1.mp4"/>
        </div>
    );
}


export default App;
