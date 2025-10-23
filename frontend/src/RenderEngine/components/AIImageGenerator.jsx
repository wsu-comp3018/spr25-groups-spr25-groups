import React, {useEffect, useState} from "react";
// THE FOLLOWING CODE WAS WRITTEN BY MOBEENA

export default function AIImageGenerator({ prompt, setImageUrl, isSubmitted }) {
    const [error, setError] = useState("");


    useEffect(() => {
        if (!isSubmitted) return;

        if (!prompt?.trim()) return;

        const generate = async () => {
            try {
                const res = await fetch("http://localhost:5000/generate-photo", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt }),
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const blob = await res.blob();
                setImageUrl(URL.createObjectURL(blob));
            } catch (err) {
                setError("Network error");
            }
        };
        generate();
    }, [isSubmitted]);
    if (error) return <div>{error}</div>
    return null;
}