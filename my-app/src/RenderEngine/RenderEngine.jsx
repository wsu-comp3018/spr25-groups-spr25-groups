import {useRef, useEffect, useState} from "react";
import AudioEngine from "./components/AudioEngine";
import Liricle from "liricle";
import {lyricParser} from "./components/lyricParser";
import Visualiser from "./components/Visualiser";

// Render Engine function
// This function combines the audio, background, visualiser and lyrics all into
// one video
export default function RenderEngine({audioSource, backgroundSource, lyricsSource, visualiserSource}) {

    // references to html element
    const audioRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const lyricParserRef = useRef(null);
    const audioContextRef = useRef(null);

    // reference to a particular lyric line
    const lineRef = useRef(null);
    const visualiserRef = useRef(null);

    // state for bpm detector node
    // used in the dependency array of 'Visualiser.jsx' useEffect function
    const [realtimeAnalyserNode, setRealtimeAnalyserNode] = useState(null);

    const canvasRef = useRef(null);

    // play and pause video by clicking
    const onClick = () => {
        if (audioRef.current.paused) {
            audioContextRef.current.resume();
            audioRef.current.play();
            visualiserRef.current.play();
        } else {
            audioRef.current.pause();
            visualiserRef.current.pause();
        }
    }

    // function to combine all elements into one video
    useEffect(() => {

        // lyric parser
        lyricParserRef.current = new Liricle();
        lyricParser({lyricParserRef, lyricSource: lyricsSource, lineRef});
        const lyricInstance = lyricParserRef.current;

        const canvas = canvasRef.current;
        const canvasContext = canvas.getContext("2d");

        // playback time in seconds
        let offset = 0;

        /*
        * used to determine how long the lyrics has been on the screen for
        * */
        let inactivity = 0;

        // device pixel ratio, used to scale up resolution for higher quality monitors
        const dpr = window.devicePixelRatio;

        // get size of actual canvas
        const rect = canvas.getBoundingClientRect();

        // scale pixels based on dpr
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvasContext.scale(dpr, dpr);

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const draw = () => {
            // checks if audioRef exists, if not keep calling function until it does
            if (!audioRef.current) {
                requestAnimationFrame(draw);
                return;
            }

            // if audio has ended, stop rendering
            if (offset === audioRef.current.duration) {
                return;
            }

            // set offset based on audio's time, then sync it with lyricParser
            offset = audioRef.current.currentTime;
            lyricInstance.sync(offset);

            // set inactivity to how long the lyrics have been on the screen
            if (lineRef.current !== null) {
                inactivity = offset - lineRef.current.time;
            }

            canvasContext.drawImage(visualiserRef.current, 0, 0, rect.width, rect.height);

            if (lineRef.current !== null && inactivity < 4) {
                inactivity = 0;
                canvasContext.textAlign = "center";
                canvasContext.fillStyle = "white";
                canvasContext.strokeStyle= "black";
                canvasContext.font = "80px 'Fuzzy Bubbles'";
                canvasContext.fillText(lineRef.current.text, rect.width / 2, rect.height - 40 );
                canvasContext.strokeText(lineRef.current.text, rect.width / 2, rect.height - 40);
            }
            requestAnimationFrame(draw);
        }
        requestAnimationFrame(draw);
    }, [])

    return (
        <>
            <AudioEngine audioSource={audioSource}
                         audioRef={audioRef}
                         mediaStreamRef={mediaStreamRef}
                         audioContextRef={audioContextRef}
                         setRealTimeAnalyserNode={setRealtimeAnalyserNode}
            />

            <Visualiser realtimeAnalyserNode={realtimeAnalyserNode}
                        visualiserSource={visualiserSource}
                        visualiserRef={visualiserRef}/>
            <canvas ref={canvasRef} className="canvas" onClick={onClick}></canvas>
        </>
    )
}