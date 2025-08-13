import {useEffect, useRef, useState} from 'react';

export default function AudioVisualisation({audioPath}) {
    const containerRef = useRef(null)
    const p5Ref = useRef(null);
    const [mode, setMode] = useState('wave');
    const modeRef = useRef(null)

    const changeMode = (event) => {
        modeRef.current = event.target.value;
        setMode(event.target.value);
    }

    useEffect(() => {

        const canvas = (p) => {

            let isBufferReady = false;
            let song;
            let fft;
            let w;

            p.preload = () => {
                isBufferReady = false;
                if (song) {
                    song.stop();
                    song.disconnect();
                    song = null;
                }

                song = p.loadSound(audioPath, () => {
                    isBufferReady = true;
                });
            }

            // define p5 setup
            p.setup = () => {
                p.createCanvas(p.windowWidth, p.windowHeight);
                fft = new window.p5.FFT(0.9, 1024);
                p.colorMode(p.HSB, 100);
            }

            let smoothed = [];
            let averageTarget;
            let spectrum;
            let wave;

            // draw function
            p.draw = () => {
                if (modeRef.current === 'wave') {
                    p.setFrameRate(60);
                    p.background(0);
                    p.stroke(255);
                    p.strokeWeight(5);
                    p.noFill();
                    wave = fft.waveform()
                } else {
                    spectrum = fft.analyze();
                }

                if (modeRef.current === 'wave') {
                    p.beginShape();
                    for (let i = 0; i < p.width; i++) {
                        let index = p.floor(p.map(i, 0, p.width, 0, wave.length));
                        let target = wave[index] * 1200 + p.height / 2;

                        if (smoothed[i] === undefined) smoothed[i] = target;

                        const rise = 0.5;
                        const fall = 0.05;

                        smoothed[i] = (target > smoothed[i]) ? p.lerp(smoothed[i], target, rise) :
                            p.lerp(smoothed[i], target, fall);

                        if (smoothed[i + 1] !== undefined) {
                            averageTarget = (smoothed[i - 1] + smoothed[i + 1]) / 2;
                        }
                        p.curveVertex(i, averageTarget);
                    }
                    p.endShape();
                } else {
                    w = p.width / 64;
                    p.background(0);
                    p.stroke(255, 0.1);
                    p.strokeWeight(5);
                    p.noFill();

                    for (let i = 0; i < spectrum.length; i++) {
                        let amp = spectrum[i];
                        let y = p.map(amp, 0, 255, p.height, 0);

                        p.fill(i, 255, 255);
                        p.rect(i * w, y, w - 2, p.height - y);
                    }
                }
            }

            p.mouseClicked = () => {
                if (!song) return;
                if (song.isPlaying() && isBufferReady) {
                    song.pause();
                    p.noLoop();
                } else if (isBufferReady) {
                    song.play();
                    p.loop();
                }
            }
        }


        p5Ref.current = new window.p5(canvas, containerRef.current);

        return () => {
            p5Ref.current.remove();
            p5Ref.current = null;
        }
    }, [audioPath])

    return (
        <>
            <select className="audio-mode" onChange={changeMode}>
                <option value="wave">wave</option>
                <option value="equaliser">equaliser</option>
            </select>
            <div ref={containerRef}></div>
        </>
    );
}