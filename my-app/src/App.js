import './App.css';
import RenderEngine from "./RenderEngine/RenderEngine";

function App() {

    return (
        <div className="App">
            <RenderEngine audioSource="/audio-test/countingstars.mp3" lyricsSource="/lyrics/countingstars.lrc"
                          visualiserSource="/visualisers/visualiser3.mp4"/>
        </div>
    );
}


export default App;
