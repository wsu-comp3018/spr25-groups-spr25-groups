import '../../frontend/src/styles/App.css';
import React, {useEffect, useState} from 'react';
import RenderEngine from "../../frontend/src/RenderEngine/RenderEngine";
import UIController from "./UI/UIController";

function App() {
    return (
        <div className="App">
            <UIController />
        </div>
    );
}

export default App;