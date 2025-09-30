export default function drawBackground(contextRef, canvasRef, backgroundRef, offset) {
    const canvasContext = contextRef.current;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    // sin function for swaying motion of background (used in combination with video offset)
    const sway = Math.sin(offset * 0.5) * 20;
    const backgroundWidth = rect.width * 1.2;
    const backgroundHeight = rect.height * 1.2;

    const x = -((backgroundWidth - rect.width) / 2) + sway;
    const y = -((backgroundHeight - rect.height) / 2);

    canvasContext.drawImage(backgroundRef.current, x, y, backgroundWidth, backgroundHeight);
    canvasContext.fillStyle = "rgba(0, 0, 0, 0.4)";
    canvasContext.fillRect(x, y, backgroundWidth, backgroundHeight);
}