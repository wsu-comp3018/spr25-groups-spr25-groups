export default function AudioVisualiserSettings( {setOptions} ) {

    // function which checks what option has been selected for '
    const changeDisplayMode = (event) => {
        const selectedDisplay = event.target.value;
        let selectedMode = 1;
        switch(selectedDisplay) {
            case 'wave': selectedMode = 10;
            break;
            case 'equaliser': selectedMode = 7;
            break;
        }
        setOptions(prevOptions => ({...prevOptions, mode: selectedMode}))
    }

    const changeWidth = (event) => {
        const selectedWidth = parseFloat(event.target.value);
        console.log(selectedWidth);
        setOptions(prevOptions => ({...prevOptions, lineWidth: selectedWidth}))
    }

    const changeBarSpace = (event) => {
        const selectedBarSpace = event.target.value;
        setOptions(prevOptions => ({...prevOptions, barSpace: selectedBarSpace}))
    }

    return (
        <div>
            <label>Display Type
            <select className="audio-drop-down" onChange={changeDisplayMode}>
                <option value="wave">Waveform</option>
                <option value="equaliser">Equaliser</option>
            </select>
            </label>
            <label>Width
                <input type="range" min="0" max="10" step="0.1" onChange={changeWidth}/>
            </label>
            <label>Bar Spacing
                <input type="range" min="0" max="0.9" step="0.1" onChange={changeBarSpace}/>
            </label>
        </div>
    );
}