import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { IMAGE_BIN_DIR } from "../config/storageConfig.js";

const resolveImageDir = () => {
  return path.resolve(process.cwd(), IMAGE_BIN_DIR);
};

const buildFileName = (originalName) => {
  const extension = path.extname(originalName) || ".jpg";
  return `${randomUUID()}${extension}`;
};

const ensureImageDir = async () => {
  const dir = resolveImageDir();
  await mkdir(dir, { recursive: true });
  return dir;
};

const saveImage = async (file) => {
  const dir = await ensureImageDir();
  const fileName = buildFileName(file.originalname);
  const filePath = path.join(dir, fileName);

  await writeFile(filePath, file.buffer);

  return `/images/${fileName}`;
};

export { saveImage };
