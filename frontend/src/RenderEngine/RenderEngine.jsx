import {useRef, useEffect, useState} from "react";
import AudioEngine from "./components/AudioEngine";
import Liricle from "liricle";
import {lyricParser} from "./components/lyricParser";
import Visualiser from "./components/Visualiser";
import Background from "./components/Background";
import Logo from "./components/Logo";
import drawBackground from "./components/helper/drawBackground";
import drawText from "./components/helper/drawText";
import drawLogo from "./components/helper/drawLogo";
import "../styles/App.css"

// Render Engine function
// This function combines the audio, background, visualiser, logo and lyrics all into
// one video
export default function RenderEngine({audioSource, backgroundSource, lyricsSource, visualiserSource}) {

    // references to html element
    const audioRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const lyricParserRef = useRef(null);
    const audioContextRef = useRef(null);
    const backgroundRef = useRef(null);
    const logoRef = useRef(null);

    // reference to a particular lyric line
    const lineRef = useRef(null);

    const visualiserRef = useRef(null);

    // state for bpm detector node
    // used in the dependency array of 'Visualiser.jsx' useEffect function
    const [realtimeAnalyserNode, setRealtimeAnalyserNode] = useState(null);

    const canvasRef = useRef(null);
    const contextRef = useRef(null);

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
        contextRef.current = canvasContext;

        // playback time in seconds
        let offset = 0;

        // device pixel ratio, used to scale up resolution for higher quality monitors
        const dpr = window.devicePixelRatio;

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            canvasContext.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        const draw = () => {
            const rect = canvas.getBoundingClientRect();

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
            canvasContext.clearRect(0, 0, rect.width, rect.height);

            canvasContext.fillStyle = "rgba(0,0,0,0)";
            canvasContext.fillRect(0, 0, canvas.width, canvas.height);
            canvasContext.globalCompositeOperation = "source-over";

            // set offset based on audio's time, then sync it with lyricParser
            offset = audioRef.current.currentTime;
            lyricInstance.sync(offset);

            if (backgroundRef.current) {
                drawBackground(contextRef, canvasRef, backgroundRef, offset);
            }

            if (visualiserRef.current) {
                const offsetX = (rect.width - rect.width / 1.4)/2;

                canvasContext.drawImage(visualiserRef.current, offsetX, 0, rect.width / 1.4, rect.height);
            }

            // Draw the GEMTRACKS logo as a watermark (behind text)
            if (logoRef.current) {
                drawLogo(contextRef, canvasRef, logoRef, offset);
            }

            if (lineRef.current !== null) {
                const x = rect.width/2;
                const y = rect.height/2;
                drawText(contextRef, lineRef, x, y, offset);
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
            <Logo logoSource="/images/Logo.jpg" logoRef={logoRef}/>
            <canvas ref={canvasRef} className="canvas" onClick={onClick}></canvas>
        </>
    )
}