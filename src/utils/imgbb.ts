/**
 * Utility to upload images to ImgBB directly.
 * Allows profile avatar updates or deposit receipt proofs uploads.
 */

const IMGBB_API_KEY = "5fd2a4346ac2e5485a916a5d734d508b";

export async function uploadToImgBB(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`ImgBB upload failed with status ${response.status}`);
    }

    const json = await response.json();
    if (json && json.data && json.data.url) {
      return json.data.url;
    } else {
      throw new Error("ImgBB response parsed incorrectly, missing url");
    }
  } catch (error) {
    console.error("ImgBB upload error:", error);
    throw error;
  }
}
