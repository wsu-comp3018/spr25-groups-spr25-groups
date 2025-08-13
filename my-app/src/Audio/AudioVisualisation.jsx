import {useEffect, useRef} from 'react';

export default function AudioVisualisation({audioPath}) {
    const containerRef = useRef(null)
    const p5Ref = useRef(null);

    useEffect(() => {

        const canvas = (p) => {

            let isBufferReady = false;
            let song;
            let fft;

            p.preload = () => {
                song = p.loadSound(audioPath, () => {
                    isBufferReady = true;
                });
            }

            // define p5 setup
            p.setup = () => {
                p.createCanvas(p.windowWidth, p.windowHeight);
                fft = new window.p5.FFT(0.9, 1024);
                p.colorMode(p.HSB, 100);
                p.smooth();
            }

            let smoothed = [];
            let averageTarget;

            // draw function
            p.draw = () => {
                p.setFrameRate(60);
                p.background(0);
                p.stroke(255);
                p.strokeWeight(5);
                p.noFill();

                let wave = fft.waveform()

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
                        averageTarget = (smoothed[i - 1] + smoothed[i + 1])/2;
                    }

                    p.curveVertex(i, averageTarget);
                }
                p.endShape();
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

    return <div ref={containerRef}></div>
}