import BpmDetector from "./BpmDetector";
import {useRef} from "react";

export default function FormTest() {
    const videoRef = useRef(null);
    let audio, video, image, lyric;

    const handleAudio = (data) => {
        audio = data.target.files[0];
    }

    const handleVideo = (data) => {
        video = data.target.files[0];
    }

    const handleImage = (data) => {
        image = data.target.files[0];
    }

    const handleLyric  = (data) => {
        lyric = data.target.files[0];
    }

    const onSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData();
        const audioSrc = URL.createObjectURL(audio);
        const bpm = await BpmDetector({ audioPath: audioSrc});

        formData.append("audio", audio);
        formData.append("visualiser", video);
        formData.append("background", image);
        formData.append("lyrics", lyric);
        formData.append("bpm", bpm);

        try {
            const response = await fetch("http://localhost:5000/process", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Processing failed.");
            }

            const result = await response.blob();
            const url = URL.createObjectURL(result);
            videoRef.current.src = url;
        } catch (error) {
            console.error(error);
        }
    }


    return (
        <>
            <label>Audio</label>
            <input type="file" accept="audio/*" onChange={handleAudio} />

            <label>Video</label>
            <input type="file" accept="video/*" onChange={handleVideo} />

            <label>Image</label>
            <input type="file" accept="image/*" onChange={handleImage} />
            <input type="file" accept=".lrc" onChange={handleLyric} />
            <input type="submit" onClick={onSubmit}/>
            <video controls ref={videoRef}/>
        </>
    )
}