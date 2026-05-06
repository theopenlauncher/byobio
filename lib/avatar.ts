export function getDiceBearUrl(username: string): string {
  // Using "thumbs" style — friendly illustrated avatars, no API key needed
  return `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(username)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf&backgroundType=gradientLinear&shapeColor=0a5b83,1c799f,69d2e7`;
}

export function resolveAvatar(username: string, customUrl?: string): string {
  if (customUrl && customUrl.startsWith("http")) return customUrl;
  return getDiceBearUrl(username);
}
