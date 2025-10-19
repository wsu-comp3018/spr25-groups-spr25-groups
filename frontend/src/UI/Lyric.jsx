// THE FOLLOWING JS CODE WAS WRITTEN BY JARROD ZAMORRA
// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY JARROD
// THE FOLLOWING JS CODE WAS THEN REFACTORED BY STEVEN USING CHATGPT FOR REACTJS


import {useEffect, useMemo, useRef, useState} from "react";
import "../styles/Lyric.css";

export default function Lyrics({audioUrl, setSelectedLyric, backgroundUrl, transcription}) {
    const fileClickRef = useRef(null);
    const [error, setError] = useState(null);

    const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    if (file.name.endsWith(".srt")) {
        // read srt file as text and parse it to marked lyrics list
        const reader = new FileReader();
        reader.onload = () => {
            const srtText = reader.result;
            const parsedLyrics = parseSrtToMarkedLyrics(srtText);
            setMarkedLyrics(parsedLyrics);
        };
        reader.readAsText(file);
    } else {
        // otherwise assume its audio
        setSelectedLyric(url);
    }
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
    const sec = time % 60;
    const s = sec < 10 ? `0${sec.toFixed(3)}` : sec.toFixed(3);
    return `${m}:${s}`;
}


    // this is for converting .srt ot .lrc (lyric format)
    function srtToLrc(srtText) {
        // starts by reformatting output into chunks
        // split up whenever theres a blank line
        const chunks = srtText.trim().split(/\n\n+/); 
        // split chunk into single lines
        const lrcLines = chunks.map(chunk => {
            const lines = chunk.split("\n");
            // skip chunks that arent valid (should be 3 lines per chunk: an index num, timestamp, and the lyric text)
            if (lines.length < 3) return null;
            // timestamp line 
            const timeLine = lines[1].trim(); 
            // the rest is lyrics
            const lyricText = lines.slice(2).join(" "); 

            // split by --> to separate start and end timed
            const startTimeStr = timeLine.split(" --> ")[0]; 
            const lrcTime = formatSrtTimeToLrc(startTimeStr);

            // format as [mm:ss:xx]lyric (lrc format)
            return `[${lrcTime}]${lyricText}`;
            // remove the invalid chunks and join all the lines back together
        }).filter(Boolean);
        return lrcLines.join("\n");
    }

    // format from srt timestamp structure to lrc 
    function formatSrtTimeToLrc(srtTime) {
        // srt format: 00:00:05,300 (5 sec 30 millisec)
        // split by comma to get the ms
        const [hms, ms] = srtTime.split(",");
        // split by :  to get the sec
        const [hh, mm, ss] = hms.split(":").map(Number);
        // calc total sec
        const totalSeconds = hh * 3600 + mm * 60 + ss;
        // div by 10 to get ms
        const hundredths = Math.round(Number(ms) / 10);
        // get mins by / total seconds by 60 and the remainder will be the seconds
        const minPart = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
        const secPart = (totalSeconds % 60).toString().padStart(2, "0");
        const hundredthsPart = hundredths.toString().padStart(2, "0");
        // format lrc style
        return `${minPart}:${secPart}.${hundredthsPart}`;
    }

    
    function parseSrtToMarkedLyrics(srtText) {
        const chunks = srtText.trim().split(/\n\n+/);
        return chunks.map(chunk => {
            const lines = chunk.split("\n");
            // skip chunks that arent valid
            if (lines.length < 3) return null;

            // get the time range line and trim white space
            const timeLine = lines[1].trim();
            
            // split by --> to separate start and end timed
            const [startStr, endStr] = timeLine.split(" --> ");
            // converts to seconds format
            const start = srtTimeToSeconds(startStr);
            const end = srtTimeToSeconds(endStr);
            // make sure all the lines of the lyric line is together on the same line
            const lyric = lines.slice(2).join(" ");

            // return obj
            return { start, end, lyric };
        }).filter(Boolean);
    }

    function srtTimeToSeconds(srtTime) {
        // convert the timestamps that srt comes up with into seconds (e.g saying 5.3 sec instead of 00:00:05,300) for the player
        const [hms, ms] = srtTime.split(",");
        const [hh, mm, ss] = hms.split(":").map(Number);
        return hh * 3600 + mm * 60 + ss + Number(ms) / 1000;
    }

    // inside Lyric.jsx

    const handleSaveLyrics = () => {
    const lrcText = markedLyrics
        .map(({ start, lyric }) => `[${formatLrcTime(start)}]${lyric}`)
        .join("\n");

    const blob = new Blob([lrcText], { type: "text/plain" });
    const lrcUrl = URL.createObjectURL(blob);

    setSelectedLyric(lrcUrl); // pass Blob URL to parent (UIController)
    alert("Lyrics saved and ready for preview!");
};



    // ensure audio src updates when prop changes
    useEffect(() => {
        if (transcription) {
            const parsed = parseSrtToMarkedLyrics(transcription);
            setMarkedLyrics(parsed);
        }
    }, [transcription]);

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
                                src={audioUrl}
                                onLoadedMetadata={handleLoadedMetadata}
                                onTimeUpdate={handleTimeUpdate}
                            />

                            {/* the dual slider */}
                            <div className="slider-container">
                                {/* these are overlayaed on top of each other */}
                                <div className="dual-slider">
                                    {/* one for start and one for end */}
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

                            {/* labels just to let the user know where their sliders are at, for lyric alignment */}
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
                            {/* changes to fit the whole width */}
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
                            <button className="btn bS" onClick={handleSaveLyrics}>Save Lyrics</button>
                            <button
                                    className="btn bS"
                                    onClick={() => {
                                        const blob = new Blob(
                                            [markedLyrics.map(({ start, lyric }) => `[${formatLrcTime(start)}]${lyric}`).join("\n")],
                                            { type: "text/plain" }
                                        );
                                        const a = document.createElement("a");
                                        a.href = URL.createObjectURL(blob);
                                        a.download = "lyrics.lrc";
                                        a.click();
                                    }}
                                    >
                                    Download .lrc
                                    </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
