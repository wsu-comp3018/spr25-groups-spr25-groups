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

    const line = lineRef.current || { time: 0, end: 0, text: '' };

    const startTime = offset - (line.time || 0);
    // choose the end time when its provided
    const duration = (typeof line.end === 'number' && line.end > line.time) ? (line.end - line.time) : 4;

    if (startTime >= 0 && startTime <= duration) {
        for (let i = 0; i < 3; i++) {
            canvasContext.fillText(line.text || '', x, y/1.05);
        }
    }
    canvasContext.restore();
}
