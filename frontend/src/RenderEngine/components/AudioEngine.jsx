import {useEffect, useRef} from "react";
import {createRealTimeBpmProcessor} from "realtime-bpm-analyzer";

// handles audio playback, bpm detection, and stream setup for export.
export default function AudioEngine(
    {
        audioSource, audioRef, mediaStreamRef,
        audioContextRef, setRealTimeAnalyserNode} ) {

    const sourceRef = useRef(null);
    const analyserRef = useRef(null);

    useEffect(() => {
        async function init() {

            if (!audioContextRef.current) {
                audioContextRef.current = new AudioContext();
            }
            const audioContext = audioContextRef.current;

            // create MediaElementNode

            if (!sourceRef.current) {
                sourceRef.current = audioContext.createMediaElementSource(audioRef.current);
            }

            // set realTimeNode state, so it updates in 'visualiser'
            analyserRef.current = await createRealTimeBpmProcessor(audioContext,
                {
                    continuousAnalysis: true,
                    stabilizationTime: 20_000,
                });

            // connect bpm detector to mediaelementsource (so it can listen to the audio)
            sourceRef.current.connect(analyserRef.current);

            setRealTimeAnalyserNode(analyserRef.current);

            // create media stream destination (allows it to be recordable)
            const dest = audioContext.createMediaStreamDestination();

            // connect audio data into media stream
            sourceRef.current.connect(dest);
            sourceRef.current.connect(audioContext.destination);
            mediaStreamRef.current = new MediaRecorder(dest.stream);
        }

        init();

    }, [])

    return (
        <>
            {audioSource ? (
                <audio controls src={audioSource} ref={audioRef} style={{width: '100%'}}></audio>
            ) : (
                <audio ref={audioRef} style={{display: 'none'}}></audio>
            )}
        </>
    )
}