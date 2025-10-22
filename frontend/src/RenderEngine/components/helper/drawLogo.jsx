export default function drawLogo(contextRef, canvasRef, logoRef, offset, isSubscribed = false) {
    const canvasContext = contextRef.current;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    // If user is subscribed or authenticated, don't show watermark
    if (isSubscribed || !logoRef.current) return;

    // Save the current context state
    canvasContext.save();

    // Logo in top right corner
    const logoScale = 0.15;
    const logoWidth = rect.width * logoScale;
    const logoHeight = (logoRef.current.naturalHeight / logoRef.current.naturalWidth) * logoWidth;
    
    // Position logo in top right corner with some padding
    const padding = 20;
    const x = rect.width - logoWidth - padding;
    const y = padding;

    // Increased transparency for watermark effect
    canvasContext.globalAlpha = 0.3;

    // Remove rotation for cleaner top-right placement
    canvasContext.translate(x, y);

    // Draw the logo in top right corner
    canvasContext.drawImage(logoRef.current, 0, 0, logoWidth, logoHeight);

    // Restore the context state - this ensures no interference with subsequent drawings
    canvasContext.restore();
}