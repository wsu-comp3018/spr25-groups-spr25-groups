import { useRef } from "react";
import BpmDetector from "./BpmDetector";

export default function Test() {
    const audioRef = useRef(null);

    const handleChange = async () => {
        const file = audioRef.current.files[0]; // get first file
        if (!file) return;

        const audioSrc = URL.createObjectURL(file); // blob URL for preview
        const tempo = await BpmDetector(audioSrc);  // run BPM detector
        console.log("Detected BPM:", tempo);
    };

    return (
        <div>
            <label>Select audio file:</label>
            <input type="file" accept="audio/*" ref={audioRef} onChange={handleChange} />
        </div>
    );
}
