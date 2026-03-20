import { Buffer } from 'buffer';

export const dataURLtoFile = (dataUrl:string | null, filename:string): File | null => {
  if (!dataUrl) return null;

  const arr = dataUrl.split(',');
  if (arr.length < 2) return null;

  const mimeArr = arr[0].match(/:(.*?);/);
  if (!mimeArr || mimeArr.length < 2) return null;

  const mime = mimeArr[1];
  const buff = Buffer.from(arr[1], 'base64');
  return new File([buff], filename, {type:mime});
}