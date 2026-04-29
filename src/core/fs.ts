import { mkdirSync, readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";

export function ensureDir(dirPath: string): void {
  mkdirSync(dirPath, { recursive: true });
}

export function fileExists(filePath: string): boolean {
  return existsSync(filePath);
}

export function readTextFile(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

export function writeTextFile(filePath: string, content: string): void {
  ensureDir(path.dirname(filePath));
  writeFileSync(filePath, content, "utf8");
}

export function readJsonFile<T>(filePath: string): T {
  return JSON.parse(readTextFile(filePath)) as T;
}

export function writeJsonFile(filePath: string, value: unknown): void {
  writeTextFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

export function removeFile(filePath: string): void {
  if (existsSync(filePath)) {
    rmSync(filePath);
  }
}
