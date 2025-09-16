import {useRef, useEffect, useState} from "react";
import AudioEngine from "./components/AudioEngine";
import Liricle from "liricle";
import {lyricParser} from "./components/lyricParser";
import Visualiser from "./components/Visualiser";
import Background from "./components/Background";

// Render Engine function
// This function combines the audio, background, visualiser and lyrics all into
// one video
export default function RenderEngine({audioSource, backgroundSource, lyricsSource, visualiserSource}) {

    // references to html element
    const audioRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const lyricParserRef = useRef(null);
    const audioContextRef = useRef(null);
    const backgroundRef = useRef(null);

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
            canvasContext.globalCompositeOperation = "copy";
            canvasContext.fillStyle = "rgba(0,0,0,0)";
            canvasContext.fillRect(0, 0, canvas.width, canvas.height);
            canvasContext.globalCompositeOperation = "source-over";

            canvasContext.setTransform(dpr, 0, 0, dpr, 0, 0);
            canvasContext.clearRect(0, 0, canvas.width, canvas.height);

            // set offset based on audio's time, then sync it with lyricParser
            offset = audioRef.current.currentTime;
            lyricInstance.sync(offset);

            if (backgroundRef.current) {
                canvasContext.drawImage(backgroundRef.current, 0, 0, rect.width, rect.height);

            }

            if (visualiserRef.current) {
                const offsetX = (rect.width - rect.width / 1.3)/2;

                canvasContext.drawImage(visualiserRef.current, offsetX, 0, rect.width / 1.3, rect.height);
            }

            if (lineRef.current !== null) {
                canvasContext.textAlign = "center";
                canvasContext.fillStyle = "white";
                canvasContext.strokeStyle = "black";
                canvasContext.font = "60px 'Fuzzy Bubbles'";

                // add shadow to text
                canvasContext.shadowColor = "black";
                canvasContext.shadowBlur=5;
                canvasContext.shadowOffsetX = 5;
                canvasContext.shadowOffsetY = 5;

                canvasContext.fillText(lineRef.current.text, rect.width / 2, rect.height/2);
                canvasContext.strokeText(lineRef.current.text, rect.width / 2, rect.height/2);

                // remove shadow afterwards to prevent visualiser from receiving a shadow as well
                canvasContext.shadowColor = "transparent";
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
            <Background backgroundSource={backgroundSource} backgroundRef={backgroundRef}/>
            <canvas ref={canvasRef} className="canvas" onClick={onClick}></canvas>
        </>
    )
}