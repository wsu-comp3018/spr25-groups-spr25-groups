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
                    body: JSON.stringify({ prompt })
                });
                const data = await res.json();
                if (data.imageUrl) {
                    setImageUrl(data.imageUrl);
                } else {
                    setError(data.error || "Unknown error");
                }
            } catch (err) {
                setError("Network error");
            }
        };
        generate();
    }, [isSubmitted]);
    if (error) return <div>{error}</div>
    return null;
}