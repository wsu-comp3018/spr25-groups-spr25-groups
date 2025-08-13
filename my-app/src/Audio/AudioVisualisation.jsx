import {useEffect, useState, useRef} from 'react';

export default function AudioVisualisation({audioPath}) {
    const containerRef = useRef(null)
    const p5Ref = useRef(null);

    useEffect(() => {

        const canvas = (p) => {

            let isBufferReady = false;
            let song;
            let fft;
            let w;

            p.preload = () => {
                song = p.loadSound(audioPath, () => {
                    isBufferReady = true;
                });
            }

            // define p5 setup
            p.setup = () => {
                p.createCanvas(p.windowWidth, p.windowHeight);
                fft = new window.p5.FFT(0.9, 1024);
                w = p.width/64;
                p.colorMode(p.HSB, 100);
            }

            // draw function
            p.draw = () => {
                p.background(0);
                p.strokeWeight(5);
                p.noFill();

                let spectrum = fft.analyze();

                for (let i = 0; i < spectrum.length; i++) {
                    let amp = spectrum[i];
                    let y = p.map(amp, 0, 255, p.height, 0);

                    p.fill(i, 255, 255);
                    p.rect(i * w, y, w - 2, p.height - y);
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

    return <div ref={containerRef}></div>
}