import {useEffect, useRef} from "react";

export default function Visualiser({realtimeAnalyserNode, visualiserSource, visualiserRef}) {
    const prevTempoRef = useRef(null);

    useEffect(() => {
        if (!realtimeAnalyserNode) {
            return;
        }
        let best;

        realtimeAnalyserNode.port.onmessage = (event) => {
            if (event.data.message === 'BPM_STABLE') {
                let candidates = event.data.data.bpm;

                best = candidates[0];

                candidates.forEach(candidate => {
                    if (candidate.count > best.count) {
                        best = candidate;
                    }
                })
                visualiserRef.current.playbackRate = best.tempo / 100;
                console.log(best.tempo);
            }

            if (prevTempoRef.current !== null && best.tempo !== null && (Math.abs(best.tempo - prevTempoRef.current.tempo)) > 10) {
                visualiserRef.current.playbackRate = best.tempo/100;
                prevTempoRef.current = best;
            }
        }
    }, [realtimeAnalyserNode]);

    return (
        <video loop muted src={visualiserSource} ref={visualiserRef} className="visualiser"></video>
    )
}