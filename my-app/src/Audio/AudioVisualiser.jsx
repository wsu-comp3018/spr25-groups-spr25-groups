import { useEffect, useRef } from 'react';
import AudioMotionAnalyser from 'audiomotion-analyzer';

export default function AudioVisualiser({ audioEl}) {
    const containerRef = useRef(null);
    const analyserRef = useRef(null);

    // create analyzer
    useEffect(() => {
        if (!containerRef.current) return;
        analyserRef.current = new AudioMotionAnalyser(containerRef.current, {
            height: 160,
            gradient: 'prism',
        });
        return () => {
            analyserRef.current?.disconnectInput?.();
            analyserRef.current?.destroy();
            analyserRef.current = null;
        };
    }, []);

    // connect when the ref becomes populated
    useEffect(() => {
        if (!analyserRef.current || !audioEl) return;
        analyserRef.current.connectInput(audioEl);
    }, [audioEl]);               // runs again after ref is populated

    return <div ref={containerRef} style={{ width: '100%', height: 160 }} />;
}
