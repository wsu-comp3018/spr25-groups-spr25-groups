import {useRef, useEffect, useState} from "react";
import AudioEngine from "./components/AudioEngine";
import Liricle from "liricle";
import {lyricParser} from "./components/lyricParser";
import Visualiser from "./components/Visualiser";

export default function RenderEngine({audioSource, backgroundSource, lyricsSource, visualiserSource}) {
    const audioRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const lyricParserRef = useRef(null);
    const audioContextRef = useRef(null);
    const lineRef = useRef(null);
    const visualiserRef = useRef(null);

    const [realtimeAnalyserNode, setRealtimeAnalyserNode] = useState(null);

    const canvasRef = useRef(null);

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

    useEffect(() => {
        lyricParserRef.current = new Liricle();
        lyricParser({lyricParserRef, lyricSource: lyricsSource, lineRef});
        const lyricInstance = lyricParserRef.current;

        const canvas = canvasRef.current;
        const canvasContext = canvas.getContext("2d");
        let offset = 0;
        let inactivity = 0;

        const dpr = window.devicePixelRatio;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvasContext.scale(dpr, dpr);

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const draw = () => {
            if (!audioRef.current) {
                requestAnimationFrame(draw);
                return;
            }

            if (offset === audioRef.current.duration) {
                return;
            }

            offset = audioRef.current.currentTime;
            lyricInstance.sync(offset);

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