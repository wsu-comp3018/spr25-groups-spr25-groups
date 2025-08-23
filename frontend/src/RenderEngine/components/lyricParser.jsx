// lyric parser
// used to sync audio offset and lrc file
export function lyricParser({lyricParserRef, lyricSource, lineRef}) {
    lyricParserRef.current.on("load", (data) => {
        console.log("Loaded lyrics: ", data);
    })

    lyricParserRef.current.on("loaderror", (error) => {
        console.error("Failed to load lyrics", error);
    })

    lyricParserRef.current.on("sync", (line, word) => {
        console.log(line);
        lineRef.current = line;
    })

    lyricParserRef.current.load({
        url: lyricSource
    });
}