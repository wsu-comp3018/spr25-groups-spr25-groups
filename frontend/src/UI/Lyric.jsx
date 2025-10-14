// THE FOLLOWING JS CODE WAS WRITTEN BY JARROD ZAMORRA
// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY JARROD
// THE FOLLOWING JS CODE WAS THEN REFACTORED BY STEVEN USING CHATGPT FOR REACTJS

import {useEffect, useMemo, useRef, useState} from "react";
import "../styles/Lyric.css";

export default function Lyrics({audioUrl, setSelectedLyric, backgroundUrl}) {
    const fileClickRef = useRef(null);
    const [error, setError] = useState(null);

    const handleFile = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            // if (!file.type.startsWith("audio/")) {
            //     setError("Please select a correct file type (audio)");
            //     return;
            // }
            const url = URL.createObjectURL(file);
            setSelectedLyric(url);
        }
    }

    const handleUploadClick = () => {
        fileClickRef.current.click();
    };

    // element refs
    const playerRef = useRef(null);

    // slider + player state
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [start, setStart] = useState(0);
    const [end, setEnd] = useState(0);

    // lyrics state
    const [newLyric, setNewLyric] = useState("");
    const [markedLyrics, setMarkedLyrics] = useState([]);

    // derived: current lyric text for display
    const currentLyric = useMemo(() => {
        return markedLyrics.find(l => currentTime >= l.start && currentTime <= l.end)?.lyric || "";
    }, [currentTime, markedLyrics]);

    // when metadata loads, set slider bounds and labels
    const handleLoadedMetadata = () => {
        const d = playerRef.current?.duration ?? 0;
        setDuration(d || 0);
        setStart(0);
        setEnd(d || 0);
    };

    const handleTimeUpdate = () => {
        setCurrentTime(playerRef.current?.currentTime ?? 0);
    };

    // add lyric
    const handleAddLyric = () => {
        const lyric = newLyric.trim();
        if (!lyric) return alert("please enter a lyric");
        if (end <= start) return alert("end must be after start");

        const next = [...markedLyrics, {start, end, lyric}]
            .sort((a, b) => a.start - b.start);
        setMarkedLyrics(next);
        setNewLyric("");
    };

    // edit lyric (load values back into inputs, remove item)
    const handleEdit = (idx) => {
        const item = markedLyrics[idx];
        setNewLyric(item.lyric);
        setStart(item.start);
        setEnd(item.end);
        setMarkedLyrics(prev => prev.filter((_, i) => i !== idx));
    };

    const handleDelete = (idx) => {
        setMarkedLyrics(prev => prev.filter((_, i) => i !== idx));
    };

    // slider change handlers (prevent crossing)
    const onStartChange = (e) => {
        const v = parseFloat(e.target.value);
        if (v > end) return;
        setStart(v);
        if (playerRef.current) playerRef.current.currentTime = v;
    };
    const onEndChange = (e) => {
        const v = parseFloat(e.target.value);
        if (v < start) return;
        setEnd(v);
        if (playerRef.current) playerRef.current.currentTime = v;
    };

    // double-click label editing (mm:ss)
    const promptToSeconds = (labelText) => {
        const parts = String(labelText).split(":");
        if (parts.length !== 2) return NaN;
        const m = parseInt(parts[0], 10);
        const s = parseInt(parts[1], 10);
        if (Number.isNaN(m) || Number.isNaN(s)) return NaN;
        return m * 60 + s;
    };

    const onStartLabelDblClick = () => {
        const def = formatTime(start);
        const input = window.prompt("enter start time (mm:ss):", def);
        if (input == null) return;
        const secs = promptToSeconds(input);
        if (Number.isNaN(secs)) return alert("time entered is invalid (use mm:ss)");
        if (secs > end) return alert("start time must be before end time");
        setStart(secs);
        if (playerRef.current) playerRef.current.currentTime = secs;
    };

    const onEndLabelDblClick = () => {
        const def = formatTime(end);
        const input = window.prompt("enter end time (mm:ss):", def);
        if (input == null) return;
        const secs = promptToSeconds(input);
        if (Number.isNaN(secs)) return alert("time entered is invalid (use mm:ss)");
        if (secs < start) return alert("end time must be after start time");
        setEnd(secs);
        if (playerRef.current) playerRef.current.currentTime = secs;
    };

    // helper formatters
    function formatTime(sec) {
        sec = Number(sec || 0);
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s.toString().padStart(2, "0")}`;
    }

    function formatLrcTime(time) {
        const m = String(Math.floor(time / 60)).padStart(2, "0");
        const s = (time % 60).toFixed(2).padStart(5, "0");
        return `[${m}:${s}]`;
    }

    // ensure audio src updates when prop changes
    useEffect(() => {
        if (playerRef.current && audioUrl) {
            playerRef.current.src = audioUrl;
            // letting onLoadedMetadata reset sliders when the file is ready
        }
    }, [audioUrl]);

    return (
        <>
            <div className="wrap">
                <div className="card">
                    <div className="ch">
                        <b>Upload Media</b>
                        <div className="hint">Add audio and mark lyrics with slider timestamps.</div>
                    </div>

                    <div className="ct" style={{marginTop: 16}}>
                        <div style={{marginBottom: 10}}>
                            {/* the actual player */}
                            <audio
                                id="player"
                                className="audioPlayer"
                                ref={playerRef}
                                controls
                                onLoadedMetadata={handleLoadedMetadata}
                                onTimeUpdate={handleTimeUpdate}
                            />

                            {/* the dual slider */}
                            <div className="slider-container">
                                <div className="dual-slider">
                                    <input
                                        type="range"
                                        id="startSlider"
                                        min="0"
                                        max={duration || 0}
                                        step="0.01"
                                        value={start}
                                        onChange={onStartChange}
                                    />
                                    <input
                                        type="range"
                                        id="endSlider"
                                        min="0"
                                        max={duration || 0}
                                        step="0.01"
                                        value={end}
                                        onChange={onEndChange}
                                    />
                                </div>
                            </div>

                            {/* labels */}
                            <div className="slider-labels">
                <span>
                  Start:{" "}
                    <span id="startLabel" onDoubleClick={onStartLabelDblClick}>
                    {formatTime(start)}
                  </span>
                </span>
                                <span>
                  End:{" "}
                                    <span id="endLabel" onDoubleClick={onEndLabelDblClick}>
                    {formatTime(end)}
                  </span>
                </span>
                                <span>
                  Current:{" "}
                                    <span id="currTimeLabel">{formatTime(currentTime)}</span> /{" "}
                                    <span id="durLabel">{formatTime(duration)}</span>
                </span>
                            </div>

                            {/* input + add button */}
                            <div className="row" style={{margin: "10px 0", gap: 8}}>
                                <input
                                    type="text"
                                    id="newLyric"
                                    placeholder="please type a lyric here!"
                                    value={newLyric}
                                    onChange={(e) => setNewLyric(e.target.value)}
                                />
                                <button className="btn bS" id="addLyric" onClick={handleAddLyric}>
                                    Mark timestamp & add lyric
                                </button>
                            </div>
                            <div className="row">
                                <label className="btn b5" onClick={handleUploadClick}> Upload a file</label>
                                <input id="lyricsUpload" type="file" style={{display: 'none'}}
                                       onChange={handleFile} ref={fileClickRef}/>
                            </div>

                            {/* marked lyrics list */}
                            <ul id="markedLyrics">
                                {markedLyrics.map((item, idx) => (
                                    <li key={`${item.start}-${item.end}-${idx}`}>
                                        {`${formatLrcTime(item.start)} - ${formatLrcTime(item.end)} ${item.lyric}`}{" "}
                                        <button onClick={() => handleEdit(idx)}>Edit</button>
                                        {" "}
                                        <button onClick={() => handleDelete(idx)}>Delete</button>
                                    </li>
                                ))}
                            </ul>

                            {/* current lyric display */}
                            <div id="lyricDisplay" className="lyric-display">
                                {backgroundUrl && <img src={backgroundUrl} alt="" className="lyric-bg" />}
                                <div id="currLyric" className="lyric-text">{currentLyric}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}