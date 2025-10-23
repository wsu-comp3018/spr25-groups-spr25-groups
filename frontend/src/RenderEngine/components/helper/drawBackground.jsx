// draws a moving/swaying background image onto the export canvas
export default function drawBackground(contextRef, canvasRef, backgroundRef, offset) {
    const canvasContext = contextRef.current;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    // creates a subtle left-right sway effect based on time offset
    const sway = Math.sin(offset * 0.5) * 20;
    const backgroundWidth = rect.width * 1.2;
    const backgroundHeight = rect.height * 1.2;

    // position the background so it stays centered while swaying
    const x = -((backgroundWidth - rect.width) / 2) + sway;
    const y = -((backgroundHeight - rect.height) / 2);

    // draw the image and overlay a semi-transparent dark tint for contrast
    canvasContext.drawImage(backgroundRef.current, x, y, backgroundWidth, backgroundHeight);
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.4)";
    canvasContext.fillRect(x, y, backgroundWidth, backgroundHeight);
}
