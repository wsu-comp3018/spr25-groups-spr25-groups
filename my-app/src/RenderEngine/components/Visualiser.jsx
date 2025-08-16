import {useEffect} from "react";

export default function Visualiser({realtimeAnalyserNode, visualiserSource, visualiserRef}) {
    useEffect(() => {
        if (!realtimeAnalyserNode) {
            return;
        }

        realtimeAnalyserNode.port.onmessage = (event) => {
            if (event.data.message === 'BPM_STABLE') {
                let candidates = event.data.data.bpm;

                let best = candidates[0];

                candidates.forEach(candidate => {
                    if (candidate.count > best.count) {
                        best = candidate;
                    }
                })
                console.log(best.tempo);
                visualiserRef.current.playbackRate = best.tempo / 100;
            }
        }
    }, [realtimeAnalyserNode]);

    return (
        <video loop src={visualiserSource} ref={visualiserRef} className="visualiser"></video>
    )
}