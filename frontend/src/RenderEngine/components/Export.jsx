import {useRef, useEffect, useState, useCallback} from "react";
import AudioEngine from "./AudioEngine";
import Liricle from "liricle";
import {lyricParser} from "./lyricParser";
import Visualiser from "./Visualiser";
import Background from "./Background";
import Logo from "./Logo";
import drawBackground from "./helper/drawBackground";
import drawText from "./helper/drawText";
import drawLogo from "./helper/drawLogo";
import "../../styles/Export.css";

export default function Export({
                                   audioSource,
                                   backgroundSource,
                                   lyricSource,
                                   visualiserSource,
                                   setErrorArr,
                                   bpm,
                                   isSubscribed = false,
                                   expose,                        // <— NEW: callback to expose API to parent
                                   showInternalExportButton = false, // <— toggle internal button (default off)
                               }) {
    const audioRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const lyricParserRef = useRef(null);
    const audioContextRef = useRef(null);
    const backgroundRef = useRef(null);
    const logoRef = useRef(null);
    const lineRef = useRef(null);
    const visualiserRef = useRef(null);
    const [realtimeAnalyserNode, setRealtimeAnalyserNode] = useState(null);
    const canvasRef = useRef(null);
    const contextRef = useRef(null);

    const recorderRef = useRef(null);
    const chunksRef = useRef([]);
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [exportError, setExportError] = useState(null);
    const animationFrameRef = useRef(null);

    useEffect(() => {
        if (lyricSource) {
            if (Array.isArray(lyricSource)) {
                lyricParserRef.current = {
                    sync: (offset) => {
                        try {
                            const current = lyricSource.find(l => offset >= l.start && offset <= l.end);
                            if (current) {
                                lineRef.current = { time: current.start, end: current.end, text: current.lyric };
                            } else {
                                lineRef.current = { time: 0, end: 0, text: "" };
                            }
                        } catch (e) {
                            console.error('Lyric sync (array) error:', e);
                        }
                    }
                };
            } else {
                lyricParserRef.current = new Liricle();
                lyricParser({ lyricParserRef, lyricSource, lineRef });
            }
        }
    }, [lyricSource]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const canvasContext = canvas.getContext("2d");
        contextRef.current = canvasContext;

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            const exportScale = 2;

            canvas.width  = Math.floor(rect.width  * dpr * exportScale);
            canvas.height = Math.floor(rect.height * dpr * exportScale);

            // Reset then scale to avoid compounding transforms
            canvasContext.setTransform(1, 0, 0, 1, 0, 0);
            canvasContext.scale(dpr * exportScale, dpr * exportScale);
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        const draw = () => {
            const rect = canvas.getBoundingClientRect();
            if (!audioRef.current) {
                animationFrameRef.current = requestAnimationFrame(draw);
                return;
            }
            if (audioRef.current.ended && !isExporting) return;

            canvasContext.globalCompositeOperation = "copy";
            canvasContext.clearRect(0, 0, rect.width, rect.height);
            canvasContext.fillStyle = "rgba(0,0,0,0)";
            canvasContext.fillRect(0, 0, canvas.width, canvas.height);
            canvasContext.globalCompositeOperation = "source-over";

            const offset = audioRef.current.currentTime;

            if (lyricParserRef.current) {
                try { lyricParserRef.current.sync(offset); } catch (e) { console.error("Lyric sync error:", e); }
            }

            if (backgroundRef.current) {
                drawBackground(contextRef, canvasRef, backgroundRef, offset);
            }

            if (visualiserRef.current) {
                const vid = visualiserRef.current;
                const videoRatio = (vid.videoWidth || 16) / (vid.videoHeight || 9);
                const rectW = rect.width;
                const rectH = rect.height;
                const canvasRatio = rectW / rectH;

                let drawWidth, drawHeight, offsetX, offsetY;

                if (videoRatio > canvasRatio) {
                    drawWidth  = rectW * 1.03;               // slight manual widen
                    drawHeight = rectW / videoRatio;
                    offsetX = (rectW - drawWidth) / 2;       // keep centered
                    offsetY = (rectH - drawHeight) / 2;
                } else {
                    drawHeight = rectH;
                    drawWidth  = (rectH * videoRatio) * 1.03; // slight manual widen
                    offsetY = (rectH - drawHeight) / 2;
                    offsetX = (rectW - drawWidth) / 2;
                }

                canvasContext.drawImage(vid, offsetX, offsetY, drawWidth, drawHeight);
            }

            if (logoRef.current) {
                drawLogo(contextRef, canvasRef, logoRef, offset, isSubscribed);
            }

            if (lineRef.current) {
                const x = rect.width / 2;
                const y = rect.height / 2;
                drawText(contextRef, lineRef, x, y, offset);
            }

            animationFrameRef.current = requestAnimationFrame(draw);
        };

        animationFrameRef.current = requestAnimationFrame(draw);

        return () => {
            window.removeEventListener("resize", resizeCanvas);
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [isExporting, isSubscribed]);

    const chooseMimeType = () => {
        const candidates = [
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm;codecs=h264,opus',
            'video/webm',
            'video/mp4'
        ];
        for (const type of candidates) {
            if (window.MediaRecorder && MediaRecorder.isTypeSupported?.(type)) return type;
        }
        return "";
    };

    const startExport = useCallback(async () => {
        setExportError(null);
        setIsExporting(true);
        setExportProgress(0);

        const missing = [];
        if (!audioSource) missing.push("audio");
        if (!backgroundSource) missing.push("background");
        if (!visualiserSource) missing.push("visualiser");

        if (missing.length > 0) {
            setErrorArr(missing);
            setIsExporting(false);
            setExportError("Please complete all the required steps highlighted in red.");
            return;
        }

        setErrorArr([]);

        try {
            const canvas = canvasRef.current;
            const audioEl = audioRef.current;
            if (!canvas || !audioEl) throw new Error("Canvas or audio element not ready");

            if (!audioEl.paused) audioEl.pause();

            if (audioEl.readyState < 3) {
                await new Promise((resolve) => audioEl.addEventListener('canplaythrough', resolve, { once: true }));
            }

            audioEl.currentTime = 0;
            if (visualiserRef.current?.currentTime !== undefined) {
                visualiserRef.current.currentTime = 0;
            }

            const fps = 60;
            const canvasStream = canvas.captureStream(fps);
            const videoTrack = canvasStream.getVideoTracks()[0];
            if (!videoTrack) throw new Error("Failed to capture canvas video track");

            let audioStream;
            if (audioEl.captureStream) {
                audioStream = audioEl.captureStream();
            } else if (audioEl.mozCaptureStream) {
                audioStream = audioEl.mozCaptureStream();
            } else {
                if (!audioContextRef.current) {
                    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
                }
                const source = audioContextRef.current.createMediaElementSource(audioEl);
                const destination = audioContextRef.current.createMediaStreamDestination();
                source.connect(destination);
                audioStream = destination.stream;
            }

            const audioTrack = audioStream.getAudioTracks()[0];
            if (!audioTrack) throw new Error("Failed to capture audio track");

            const combinedStream = new MediaStream([videoTrack, audioTrack]);

            const mimeType = chooseMimeType();
            const recorderOptions = {
                mimeType: mimeType || 'video/webm',
                videoBitsPerSecond: 8000000,
                audioBitsPerSecond: 192000,
            };

            const recorder = new MediaRecorder(combinedStream, recorderOptions);
            recorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'video/webm' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `lyric-video.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 100);
                setIsExporting(false);
            };

            const updateProgress = () => {
                if (audioEl.duration > 0) {
                    setExportProgress(Math.min(1, audioEl.currentTime / audioEl.duration));
                }
            };

            audioEl.addEventListener('timeupdate', updateProgress);
            audioEl.addEventListener('ended', () => {
                recorder.stop();
                audioEl.removeEventListener('timeupdate', updateProgress);
            }, { once: true });

            recorder.start();

            audioEl.muted = true;
            if (visualiserRef.current?.play) visualiserRef.current.play();
            await audioEl.play();

        } catch (error) {
            console.error("Export error:", error);
            setExportError(error.message);
            setIsExporting(false);
        }
    }, [audioSource, backgroundSource, visualiserSource, setErrorArr]);

    const cancelExport = useCallback(() => {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
            recorderRef.current.stop();
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.muted = false;
        }
        setIsExporting(false);
    }, []);

    // Expose API to parent
    useEffect(() => {
        if (typeof expose === "function") {
            expose({ startExport, cancelExport, isExporting });
            return () => expose(null);
        }
    }, [expose, startExport, cancelExport, isExporting]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const handlePlay = () => {
            if (isExporting) return;
            if (audioContextRef.current?.state === 'suspended') {
                audioContextRef.current.resume();
            }
            if (visualiserRef.current?.play) visualiserRef.current.play();
        };

        const handlePause = () => {
            if (isExporting) return;
            if (visualiserRef.current?.pause) visualiserRef.current.pause();
        };

        const handleSeeking = () => {
            if (isExporting) return;
            if (visualiserRef.current?.currentTime !== undefined) {
                visualiserRef.current.currentTime = audio.currentTime;
            }
        };

        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('seeking', handleSeeking);

        return () => {
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('seeking', handleSeeking);
        };
    }, [isExporting]);

    return (
        <div className="wrap">
            <div className="card">
                <div className="ch">
                    <b>Preview</b>
                </div>

                <div className="export-container">
                    {exportError && <div className="export-error">Error: {exportError}</div>}

                    <canvas ref={canvasRef} className="export-canvas" style={{ width: '100%' }} />

                    <div style={{ width: '100%', maxWidth: '800px', marginTop: '20px', display: isExporting ? 'none' : 'block' }}>
                        <AudioEngine
                            audioSource={audioSource}
                            audioRef={audioRef}
                            mediaStreamRef={mediaStreamRef}
                            audioContextRef={audioContextRef}
                            setRealTimeAnalyserNode={setRealtimeAnalyserNode}
                        />
                    </div>

                    <div style={{ display: 'none' }}>
                        <Visualiser
                            realtimeAnalyserNode={realtimeAnalyserNode}
                            visualiserSource={visualiserSource}
                            visualiserRef={visualiserRef}
                            bpm={bpm}
                        />
                        <Background backgroundSource={backgroundSource} backgroundRef={backgroundRef} />
                        <Logo logoSource="/images/Logo.jpg" logoRef={logoRef} />
                        <div ref={lineRef} style={{ display: "none" }} />
                    </div>

                    {showInternalExportButton && (
                        <div className="export-controls">
                            <button onClick={startExport} className="export-button">
                                {isExporting ? 'Exporting...' : 'Export Video'}
                            </button>
                        </div>
                    )}

                    {isExporting && (
                        <div className="export-overlay">
                            <div className="export-pop-up">
                                <h3>Exporting Video</h3>
                                <p>Progress: {Math.round(exportProgress * 100)}%</p>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${exportProgress * 100}%` }} />
                                </div>
                                <button onClick={cancelExport} className="cancel-button">Cancel</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
