import Stepper from "./Stepper";
import "../styles/UIController.css"
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import Visuals from "./Visuals";
import Lyrics from "./Lyric";
import Audio from "./Audio";
import PrevNext from "./PrevNext";
import {useState} from "react";
import Export from "../RenderEngine/components/Export"
import GemtracksSidebar from "./GemtracksSidebar";
import GemtracksTopBar from "./GemtracksTopBar";

export default function UIController() {
    const [selectedBackground, setSelectedBackground] = useState(null);
    const [selectedAudio, setSelectedAudio] = useState(null);
    const [bpm, setBPM] = useState(null);
    const [selectedLyric, setSelectedLyric] = useState(null);
    const [errorArr, setErrorArr] = useState([]);
    
    // Simple mock login state
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [userSubscriptionStatus, setUserSubscriptionStatus] = useState(false);
    const [showLoginForm, setShowLoginForm] = useState(false);

    const [transcription, setTranscription] = useState(""); 
    
    const [selectedVisualiser, setSelectedVisualiser] = useState("/visualisers/circleoutput.webm");

    // Registered users from database
    const registeredUsers = {
        'John': { 
            id: 1,
            username: 'john', 
            email: 'john@example.com', 
            isSubscribed: false // Free user
        },
        'Jane': { 
            id: 2,
            username: 'jane', 
            email: 'jane@example.com', 
            isSubscribed: true // Premium user
        },
        'Mike': { 
            id: 3,
            username: 'mike', 
            email: 'mike@example.com', 
            isSubscribed: false // Free user
        }
    };

    const removeError = (error) => {
        setErrorArr(prev => prev.filter(err => err !== error));
    }

    // Mock login function - only registered users can log in
    const handleLogin = (e) => {
        e.preventDefault();
        const user = registeredUsers[username.trim()];
        
        if (user) {
            setIsLoggedIn(true);
            setUserSubscriptionStatus(user.isSubscribed);
            setShowLoginForm(false);
        } else {
            alert(`User "${username}" not found.`);
        }
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setUsername('');
        setUserSubscriptionStatus(false);
    };

    return (
        <Router>
            <div className="main">
                <GemtracksTopBar/>
                <GemtracksSidebar/>
                <div className="wrap" style={{ position: 'relative' }}>
                    {/* Compact Mock Login - Top Right Corner */}
                    <div style={{ 
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 1000,
                        padding: '8px 12px', 
                        backgroundColor: isLoggedIn ? '#d4edda' : '#f8f9fa', 
                        border: `1px solid ${isLoggedIn ? '#c3e6cb' : '#dee2e6'}`,
                        borderRadius: '6px',
                        fontSize: '12px',
                        minWidth: '200px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        {isLoggedIn ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ 
                                    color: userSubscriptionStatus ? '#155724' : '#856404', 
                                    fontWeight: 'bold', 
                                    fontSize: '11px' 
                                }}>
                                    {userSubscriptionStatus ? '✓' : '○'} {username} ({userSubscriptionStatus ? 'Premium' : 'Free'})
                                </span>
                                <button 
                                    onClick={handleLogout}
                                    style={{
                                        background: '#dc3545',
                                        color: 'white',
                                        border: 'none',
                                        padding: '4px 8px',
                                        borderRadius: '3px',
                                        cursor: 'pointer',
                                        fontSize: '10px',
                                        marginLeft: '8px'
                                    }}
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div>
                                {!showLoginForm ? (
                                    <div style={{ textAlign: 'center' }}>
                                        <button
                                            onClick={() => setShowLoginForm(true)}
                                            style={{
                                                background: '#007bff',
                                                color: 'white',
                                                border: 'none',
                                                padding: '6px 12px',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '11px',
                                                width: '100%'
                                            }}
                                        >
                                            Login 
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleLogin}>
                                        <input
                                            type="text"
                                            placeholder="Username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '4px 6px',
                                                border: '1px solid #ddd',
                                                borderRadius: '3px',
                                                marginBottom: '6px',
                                                fontSize: '11px',
                                                boxSizing: 'border-box'
                                            }}
                                        />
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <button
                                                type="submit"
                                                style={{
                                                    background: '#28a745',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '4px 8px',
                                                    borderRadius: '3px',
                                                    cursor: 'pointer',
                                                    fontSize: '10px',
                                                    flex: 1
                                                }}
                                            >
                                                Login
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowLoginForm(false)}
                                                style={{
                                                    background: '#6c757d',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '4px 8px',
                                                    borderRadius: '3px',
                                                    cursor: 'pointer',
                                                    fontSize: '10px',
                                                    flex: 1
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}
                    </div>

                    <p>Lyric Video Generator</p>
                    <Stepper errorArr={errorArr}/>

                    <Routes>
                        <Route path="/" element={<Visuals
                            setSelectedBackground={setSelectedBackground}
                            setVisualiserChoice={setSelectedVisualiser} isError={errorArr.includes('background')}
                            removeError={removeError}/>}/>
                        <Route path="/audio" element={<Audio setSelectedAudio={setSelectedAudio}
                                                             setTranscription={setTranscription}
                                                             setBPM={setBPM} isError={errorArr.includes('audio')}
                        removeError={removeError}/>}/>
                        <Route path="/lyrics" element={<Lyrics audioUrl={selectedAudio}
                                                               setSelectedLyric={setSelectedLyric}
                                                               backgroundUrl={selectedBackground}
                                                               transcription={transcription}/>}/>
                        <Route path="/preview" element={<Export
                            audioSource={selectedAudio}
                            lyricSource={selectedLyric}
                            backgroundSource={selectedBackground}
                            visualiserSource={selectedVisualiser}
                            setErrorArr={setErrorArr}
                            bpm={bpm}
                            isSubscribed={userSubscriptionStatus}
                        />}/>
                    </Routes>
                    <PrevNext/>
                </div>
            </div>
        </Router>
    );
}
