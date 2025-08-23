import {useEffect} from "react";
import {createRealTimeBpmProcessor} from "realtime-bpm-analyzer";

export default function AudioEngine({audioSource, audioRef, mediaStreamRef, audioContextRef, setRealTimeAnalyserNode}) {

    useEffect(() => {
        async function init() {

            audioContextRef.current = new AudioContext();
            const audioContext = audioContextRef.current;

            // create MediaElementNode
            const source = audioContext.createMediaElementSource(audioRef.current);

            // set realTimeNode state, so it updates in 'visualiser'
            const realTimeAnalyserNode = await createRealTimeBpmProcessor(audioContext,
                {
                    continuousAnalysis: true,
                    stabilizationTime: 20_000,
                });

            // connect bpm detector to mediaelementsource (so it can listen to the audio)
            source.connect(realTimeAnalyserNode);

            setRealTimeAnalyserNode(realTimeAnalyserNode);

            // create media stream destination (allows it to be recordable)
            const dest = audioContext.createMediaStreamDestination();

            // connect audio data into media stream
            source.connect(dest);
            source.connect(audioContext.destination);
            mediaStreamRef.current = new MediaRecorder(dest.stream);
        }

        init();

    }, [])

    return (
        <>
            <audio controls src={audioSource} ref={audioRef}></audio>
        </>
    )
}