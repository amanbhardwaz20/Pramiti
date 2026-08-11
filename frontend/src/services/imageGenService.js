/**
 * Pramiti Free AI Text-to-Image Generation Service
 * Powered by Pollinations FLUX.1 Engine (100% Free, High Resolution)
 * Includes automatic 7-minute memory purge for image Blobs
 */

export async function generateAiImage(prompt) {
  if (!prompt || !prompt.trim()) {
    throw new Error('Image generation prompt cannot be empty.');
  }

  const sanitizedPrompt = prompt.replace(/[\s\0]+$/, '').trim();
  const encodedPrompt = encodeURIComponent(sanitizedPrompt);
  const seed = Math.floor(Math.random() * 1000000);

  // Pollinations FLUX.1 high-resolution free image generator URL
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true&model=flux`;

  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      throw new Error(`Image service HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);

    // Auto-revoke Blob URL after 7 minutes (420,000 ms) to enforce storage limits
    setTimeout(() => {
      try {
        URL.revokeObjectURL(blobUrl);
        console.log(`[7-Min Purge Manager] Automatically evicted AI image memory blob.`);
      } catch (_) {}
    }, 7 * 60 * 1000);

    return {
      imageUrl: blobUrl,
      rawUrl: imageUrl,
      prompt: sanitizedPrompt,
      createdAt: new Date().toISOString()
    };
  } catch (err) {
    // Fallback to direct URL if pre-fetch is blocked
    return {
      imageUrl: imageUrl,
      rawUrl: imageUrl,
      prompt: sanitizedPrompt,
      createdAt: new Date().toISOString()
    };
  }
}
