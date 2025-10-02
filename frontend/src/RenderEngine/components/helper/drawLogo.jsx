export default function drawLogo(contextRef, canvasRef, logoRef, offset) {
    const canvasContext = contextRef.current;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    if (!logoRef.current) return;

    // Save the current context state
    canvasContext.save();

    // Large watermark across the screen
    const logoScale = 0.6; // Scale the logo to 60% of canvas width for full-screen watermark
    const logoWidth = rect.width * logoScale;
    const logoHeight = (logoRef.current.naturalHeight / logoRef.current.naturalWidth) * logoWidth;
    
    // Center the logo horizontally and vertically
    const x = (rect.width - logoWidth) / 2;
    const y = (rect.height - logoHeight) / 2;

    // Very light transparency for subtle watermark effect
    canvasContext.globalAlpha = 0.15;

    // Optional: Add slight rotation for dynamic watermark effect
    canvasContext.translate(x + logoWidth / 2, y + logoHeight / 2);
    canvasContext.rotate(-0.1); // Slight diagonal angle
    canvasContext.translate(-logoWidth / 2, -logoHeight / 2);

    // Draw the large watermark logo (removed blend mode to avoid affecting other elements)
    canvasContext.drawImage(logoRef.current, 0, 0, logoWidth, logoHeight);

    // Restore the context state - this ensures no interference with subsequent drawings
    canvasContext.restore();
}