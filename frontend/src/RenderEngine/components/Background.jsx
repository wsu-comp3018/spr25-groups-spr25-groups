export default function Background( {backgroundSource, backgroundRef} ) {

    return (
        <img src={backgroundSource}
             ref={backgroundRef}
             alt="none"
             style={ { display: "none"}}
        onLoad={() => console.log("Background loaded")}
        ></img>
    )
}