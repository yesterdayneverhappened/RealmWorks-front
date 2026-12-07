export interface UploadPhoto {
  id: string;
  file: File;
  url: string;
}

export function uploadFileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}
