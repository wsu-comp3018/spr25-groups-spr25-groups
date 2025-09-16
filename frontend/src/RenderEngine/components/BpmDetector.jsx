import { analyze } from "web-audio-beat-detector";

export default async function BpmDetector({ audioPath }) {
    const audioContext = new AudioContext();
    const audio = await fetch(audioPath);
    const arrayBuffer = await audio.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    try {
        const tempo = await analyze(audioBuffer);
        console.log("Detected BPM: ", tempo);
        return tempo;
    } catch (error) {
        console.log(error);
        return 100;
    }
}
