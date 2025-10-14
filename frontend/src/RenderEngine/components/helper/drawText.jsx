export default function drawText(canvasContextRef, lineRef, x, y, offset) {
    const canvasContext = canvasContextRef.current;
    canvasContext.save();

    // draw text on center
    canvasContext.textAlign = "center";
    canvasContext.fillStyle = "white";
    canvasContext.strokeStyle = "black";
    const rect = canvasContext.canvas.getBoundingClientRect();

    const fontSize = Math.max(24, rect.height * 0.05);

    canvasContext.font = `${fontSize}px 'Fuzzy Bubbles'`;

    // add shadow to text
    canvasContext.shadowColor = "purple";
    canvasContext.shadowBlur = 40;
    canvasContext.shadowOffsetX = 10;
    canvasContext.shadowOffsetY = 0;

    const startTime = offset - lineRef.current.time;

    if (startTime <= 4) {
        for (let i = 0; i < 3; i++) {
            canvasContext.fillText(lineRef.current.text, x, y/1.05);
        }
    }
    canvasContext.restore();
}