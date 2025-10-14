import {useEffect} from "react";

// function which returns a video element and connects bpm detector to it
export default function Visualiser({realtimeAnalyserNode, visualiserSource, visualiserRef}) {

    useEffect(() => {
        if (!realtimeAnalyserNode) {
            return;
        }
        let best;

        // reads the event listener for bpm detector
        // and finds the 'best candidate' for the current bpm of the audio
        // then adjusts playback speed
        realtimeAnalyserNode.port.onmessage = (event) => {
            if (event.data.message === 'BPM_STABLE') {
                let candidates = event.data.data.bpm;

                best = candidates[0];

                candidates.forEach(candidate => {
                    if (candidate.count > best.count) {
                        best = candidate;
                    }
                })

                // set playback speed
                visualiserRef.current.playbackRate = best.tempo / 100;
                console.log(best.tempo);
            }
        }
    }, [realtimeAnalyserNode]);

    return (
        <video
            loop
            muted
            src={visualiserSource}
            ref={visualiserRef}
            className="visualiser"></video>
    )
}