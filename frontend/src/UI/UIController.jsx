// note: all html and css style designs below were made by aditi
// the following js code was written by steven pham

import Stepper from "./Stepper";
import "../styles/UIController.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Visuals from "./Visuals";
import Lyrics from "./Lyric";
import Audio from "./Audio";
import PrevNext from "./PrevNext";
import { useRef, useState } from "react";
import Export from "../RenderEngine/components/Export";
import GemtracksSidebar from "./GemtracksSidebar";
import GemtracksTopBar from "./GemtracksTopBar";
import useMockAuth from "../auth/MockAuth";
import MockAuthButton from "../auth/MockAuthButton";

// UIController component
// acts as the main router and central state manager for the lyric video maker ui.
// stores and manages user selections across each page (visuals, audio, lyrics, preview).
// connects components with shared state such as background, audio, bpm, lyrics, and export api.
// also integrates mock authentication for login and subscription features.
export default function UIController() {
    // state variables for user selections
    const [selectedBackground, setSelectedBackground] = useState(null);
    const [selectedAudio, setSelectedAudio] = useState(null);
    const [bpm, setBPM] = useState(null);
    const [selectedLyric, setSelectedLyric] = useState(null);
    const [errorArr, setErrorArr] = useState([]);
    const [transcription, setTranscription] = useState("");
    const [selectedVisualiser, setSelectedVisualiser] = useState("/visualisers/circleoutput.webm");
    const exportApiRef = useRef(null);

    // authentication state (mock auth for demo purposes, can remove it after handover)
    const {
        isLoggedIn,
        username,
        userSubscriptionStatus,
        showLoginForm,
        setShowLoginForm,
        setUsername,
        handleLogin,
        handleLogout,
    } = useMockAuth();

    // helper function to remove an error flag once resolved
    const removeError = (error) => {
        setErrorArr((prev) => prev.filter((err) => err !== error));
    };

    return (
        <Router>
            <div className="main">
                {/* gemtracks ui layout elements */}
                <GemtracksTopBar />
                <GemtracksSidebar />

                <div className="wrap">
                    {/* mock login and user status button */}
                    <MockAuthButton
                        isLoggedIn={isLoggedIn}
                        username={username}
                        userSubscriptionStatus={userSubscriptionStatus}
                        showLoginForm={showLoginForm}
                        setShowLoginForm={setShowLoginForm}
                        setUsername={setUsername}
                        handleLogin={handleLogin}
                        handleLogout={handleLogout}
                    />

                    <p>Lyric Video Generator</p>

                    {/* visual step tracker */}
                    <Stepper errorArr={errorArr} />

                    {/* main route system controlling step transitions */}
                    <Routes className="route-box">
                        {/* visuals page */}
                        <Route
                            path="/"
                            element={
                                <Visuals
                                    setSelectedBackground={setSelectedBackground}
                                    setVisualiserChoice={setSelectedVisualiser}
                                    isError={errorArr.includes("background")}
                                    removeError={removeError}
                                />
                            }
                        />

                        {/* audio page */}
                        <Route
                            path="/audio"
                            element={
                                <Audio
                                    setSelectedAudio={setSelectedAudio}
                                    setTranscription={setTranscription}
                                    setBPM={setBPM}
                                    isError={errorArr.includes("audio")}
                                    removeError={removeError}
                                />
                            }
                        />

                        {/* lyrics page */}
                        <Route
                            path="/lyrics"
                            element={
                                <Lyrics
                                    audioUrl={selectedAudio}
                                    setSelectedLyric={setSelectedLyric}
                                    backgroundUrl={selectedBackground}
                                    transcription={transcription}
                                    selectedLyric={selectedLyric}
                                />
                            }
                        />

                        {/* preview + export page */}
                        <Route
                            path="/preview"
                            element={
                                <Export
                                    audioSource={selectedAudio}
                                    lyricSource={selectedLyric}
                                    backgroundSource={selectedBackground}
                                    visualiserSource={selectedVisualiser}
                                    setErrorArr={setErrorArr}
                                    bpm={bpm}
                                    isSubscribed={userSubscriptionStatus}
                                    expose={(api) => (exportApiRef.current = api)}
                                    showInternalExportButton={false}
                                />
                            }
                        />
                    </Routes>

                    {/* navigation buttons (prev / next / export) */}
                    <PrevNext exportApiRef={exportApiRef} />
                </div>
            </div>
        </Router>
    );
}
