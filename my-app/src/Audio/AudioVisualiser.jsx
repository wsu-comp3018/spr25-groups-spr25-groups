import {useEffect, useRef, useState} from 'react';
import AudioMotionAnalyser from 'audiomotion-analyzer';
import AudioVisualiserSettings from "./AudioVisualiserSettings";

export default function AudioVisualiser({audioEl}) {
    const containerRef = useRef(null);
    const analyserRef = useRef(null);
    const defaultOptions = {
        gradient: 'classic',
        showScaleX: false,
        showPeaks: false,
        mode: 10,
        fillAlpha: 1,
        outlineBars: true,
    }
    const [options, setOptions] = useState(defaultOptions);

    // create analyser
    useEffect(() => {
        if (!containerRef.current) return;
        analyserRef.current = new AudioMotionAnalyser(containerRef.current, {
            ...options
        });
        return () => {
            analyserRef.current.disconnectInput();
            analyserRef.current.destroy();
            analyserRef.current = null;
        };
    }, []);

    // connect when the ref becomes populated
    useEffect(() => {
        if (!analyserRef.current || !audioEl) return;
        analyserRef.current.connectInput(audioEl);
    }, [audioEl]);               // runs again after ref is populated

    // runs everytime 'options' state is changed
    useEffect(() => {
        analyserRef.current.setOptions(options);
    }, [options]);

    return (
        <div>
            <div ref={containerRef} style={{width: '100%', height: 160}}/>
            <AudioVisualiserSettings setOptions={setOptions} options={options}/>
        </div>
    );
}
