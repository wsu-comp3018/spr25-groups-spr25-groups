export default function Logo( {logoSource, logoRef} ) {

    return (
        <img src={logoSource}
             ref={logoRef}
             alt="Gemtracks Logo"
             style={ { display: "none"}}
        onLoad={() => console.log("Logo loaded")}
        ></img>
    )
}