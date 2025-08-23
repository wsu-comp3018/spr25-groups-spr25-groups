import '../../frontend/src/styles/App.css';
import RenderEngine from "../../frontend/src/RenderEngine/RenderEngine";

function App() {

    return (
        <div className="App">
            <RenderEngine audioSource="/audio-test/countingstars.mp3" lyricsSource="/lyrics/countingstars.lrc"
                          visualiserSource="/visualisers/visualiser3.mp4"/>
        </div>
    );
}


export default App;
