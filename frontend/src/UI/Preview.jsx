/* NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI */
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM

import "../styles/Preview.css";
import RenderEngine from "../RenderEngine/RenderEngine";

// preview component
// displays a final render preview of the lyric video before exporting.
// passes selected audio, lyrics, background, and visualiser to the render engine.
export default function Preview({audioUrl, lyricUrl, backgroundUrl, visualiserUrl}) {
    return (
        <>
            <div className="wrap">
                {/* Preview Card */}
                <div className="card">
                    <div className="ch">
                        <b>Preview</b>
                        <span className="small">Final check before exporting.</span>
                    </div>
                            <div className="preview-canvas">
                                <RenderEngine
                                    audioSource={audioUrl}
                                    lyricsSource={lyricUrl}
                                    backgroundSource={backgroundUrl}
                                    visualiserSource={visualiserUrl}/>
                            </div>
                </div>
            </div>
        </>
    );
}
