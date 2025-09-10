import '../../frontend/src/styles/App.css';
import React, { useState } from 'react';
import RenderEngine from "../../frontend/src/RenderEngine/RenderEngine";

function App() {
    const [step, setStep] = useState(0); // 0: intro, 1: image generator, 2: visualizer
    const [generatedImageUrl, setGeneratedImageUrl] = useState(""); // Store the generated image URL

    if (step === 0) {
        return (
            <div style={{ background: 'black', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <h1 style={{ color: 'white', marginBottom: '20px' }}>Generate AI image</h1>
                <button
                    style={{
                        padding: '12px 32px',
                        fontSize: '1.2rem',
                        borderRadius: '8px',
                        background: '#222',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                    onClick={() => setStep(1)} >
                    Next
                </button>
            </div>
        );
    }

    if (step === 1) {
        return (
            <AIImageGenerator 
                onNext={(imageUrl) => {
                    setGeneratedImageUrl(imageUrl); // Store the generated image URL
                    setStep(2);
                }} 
            />
        );
    }

    return (
        <div className="App">
            <RenderEngine 
                backgroundSource={generatedImageUrl || "background/tech.png"} // Use generated image or fallback
                lyricsSource={"lyrics/countingstars.lrc"}
                visualiserSource={"visualisers/circleoutput.webm"} 
                audioSource={"audio-test/countingstars.mp3"}
            />
        </div>
    );
}

function AIImageGenerator({ onNext }) {
    const [prompt, setPrompt] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const generate = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("http://localhost:5000/generate-photo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt })
            });
            const data = await res.json();
            if (data.imageUrl) {
                setImageUrl(data.imageUrl);
            } else {
                setError(data.error || "Unknown error");
            }
        } catch (err) {
            setError("Network error");
        }
        setLoading(false);
    };

    const handleNext = () => {
        onNext(imageUrl); // Pass the generated image URL to parent
    };

    return (
        <div style={{ background: '#f6f8fa', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fff', padding: '32px 24px', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', minWidth: '320px', maxWidth: '90vw' }}>
                <h1 style={{ marginBottom: '8px', fontSize: '2rem', color: '#222' }}>AI Image Generator</h1>
                <input 
                    type="text" 
                    value={prompt} 
                    onChange={e => setPrompt(e.target.value)} 
                    placeholder="Enter a prompt" 
                    style={{ 
                        padding: '10px', 
                        borderRadius: '8px', 
                        border: '1px solid #ccc', 
                        width: '100%', 
                        fontSize: '1rem', 
                        marginBottom: '8px', 
                        boxSizing: 'border-box' 
                    }} 
                />
                <button 
                    onClick={generate} 
                    disabled={loading} 
                    style={{ 
                        padding: '10px 24px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        background: loading ? '#ccc' : '#2563eb', 
                        color: '#fff', 
                        fontSize: '1rem', 
                        cursor: loading ? 'not-allowed' : 'pointer', 
                        marginBottom: '8px' 
                    }}
                >
                    {loading ? 'Generating...' : 'Generate'}
                </button>
                
                {error && <div style={{ color: 'red', marginBottom: '8px' }}>{error}</div>}
                
                {imageUrl && (
                    <div style={{ marginTop: '16px', textAlign: 'center' }}>
                        <img 
                            src={imageUrl} 
                            alt="AI generated result" 
                            style={{ 
                                maxWidth: '100%', 
                                maxHeight: '300px',
                                borderRadius: '12px', 
                                boxShadow: '0 2px 12px rgba(0,0,0,0.07)' 
                            }} 
                        />
                        <p style={{ marginTop: '8px', color: '#666', fontSize: '0.9rem' }}>
                            This image will be used as your background
                        </p>
                    </div>
                )}
                
                <button 
                    onClick={handleNext} 
                    disabled={!imageUrl} 
                    style={{ 
                        padding: '10px 24px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        background: imageUrl ? '#2563eb' : '#ccc', 
                        color: '#fff', 
                        fontSize: '1rem', 
                        cursor: imageUrl ? 'pointer' : 'not-allowed', 
                        marginTop: '8px' 
                    }}
                >
                    Use as Background
                </button>
            </div>
        </div>
    );
}

export default App;