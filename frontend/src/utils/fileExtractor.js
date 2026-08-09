import { compressImage } from './imageCompressor';

export const processAttachment = async (file) => {
  const isImage = file.type.startsWith('image/');
  const isCodeOrText = /\.(js|jsx|ts|tsx|py|html|css|json|md|txt|csv|sql|env)$/i.test(file.name);
  const isPdf = file.type === 'application/pdf';

  if (isImage) {
    try {
      const compressedDataUrl = await compressImage(file);
      return {
        name: file.name,
        type: 'image',
        mimeType: file.type,
        data: compressedDataUrl,
        size: file.size,
      };
    } catch (e) {
      console.warn('Image compression fallback:', e);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            name: file.name,
            type: 'image',
            mimeType: file.type,
            data: reader.result,
            size: file.size,
          });
        };
        reader.readAsDataURL(file);
      });
    }
  }

  if (isCodeOrText) {
    const text = await file.text();
    return {
      name: file.name,
      type: 'code',
      content: text,
      size: file.size,
    };
  }

  if (isPdf) {
    const text = await file.text();
    return {
      name: file.name,
      type: 'document',
      content: text,
      size: file.size,
    };
  }

  throw new Error('Unsupported file format. Please upload images, code files, or text documents.');
};

export const formatPromptWithAttachments = (prompt, processedAttachments = []) => {
  if (!processedAttachments || processedAttachments.length === 0) {
    return { promptText: prompt, imagePayloads: [] };
  }

  let fullPrompt = prompt || '';
  const imagePayloads = [];

  for (const att of processedAttachments) {
    if (att.type === 'image') {
      imagePayloads.push({
        name: att.name,
        mimeType: att.mimeType,
        base64: att.data,
        data: att.data
      });
      fullPrompt += `\n\n[Attached Image: ${att.name}]`;
    } else if (att.type === 'code' || att.type === 'document') {
      fullPrompt += `\n\n--- Attachment: ${att.name} ---\n\`\`\`\n${att.content}\n\`\`\``;
    }
  }

  return { promptText: fullPrompt.trim(), imagePayloads };
};
