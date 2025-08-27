import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../frontend/src/index.css';
import App from './App';
import reportWebVitals from '../../frontend/src/reportWebVitals';
import RenderEngine from "./RenderEngine/RenderEngine";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <RenderEngine backgroundSource={"background/tech.png"} lyricsSource={"lyrics/countingstars.lrc"}
    visualiserSource={"visualisers/circleoutput.webm"} audioSource={"audio-test/countingstars.mp3"}/>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
