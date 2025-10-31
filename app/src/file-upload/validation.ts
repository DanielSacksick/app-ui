// Set this to the max file size you want to allow (currently 50MB for data files).
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "text/*",
  "text/csv",
  "text/plain",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/json",
  "application/octet-stream",
  "video/quicktime",
  "video/mp4",
] as const;
