import { getDb } from '../../database/db';
import { SUPPORTED_FILE_TYPES } from '../../../shared/constants';
import type { SearchResult } from '../../../shared/types';
import fs from 'fs';
import path from 'path';

export class LocalDocumentSearch {
  private watchDirs: string[] = [];

  setWatchDirs(dirs: string[]): void {
    this.watchDirs = dirs;
  }

  addWatchDir(dir: string): void {
    if (!this.watchDirs.includes(dir)) {
      this.watchDirs.push(dir);
    }
  }

  async indexDirectory(dirPath: string): Promise<number> {
    const db = getDb();
    let indexedCount = 0;

    const scanDir = async (currentPath: string): Promise<void> => {
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(currentPath, { withFileTypes: true });
      } catch {
        return;
      }

      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);

        if (entry.isDirectory()) {
          if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
            await scanDir(fullPath);
          }
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (SUPPORTED_FILE_TYPES.includes(ext)) {
            try {
              const content = await this.extractContent(fullPath, ext);
              if (content) {
                const stats = fs.statSync(fullPath);
                db.prepare(
                  'INSERT OR REPLACE INTO documents_fts (title, content, file_path, file_type, modified_at) VALUES (?, ?, ?, ?, ?)',
                ).run(
                  entry.name,
                  content.substring(0, 50000), // Limit content size
                  fullPath,
                  ext,
                  stats.mtimeMs,
                );
                indexedCount++;
              }
            } catch {
              // Skip files that can't be parsed
            }
          }
        }
      }
    };

    await scanDir(dirPath);
    return indexedCount;
  }

  async indexAll(): Promise<number> {
    let total = 0;
    for (const dir of this.watchDirs) {
      total += await this.indexDirectory(dir);
    }
    return total;
  }

  search(query: string, limit: number = 10): SearchResult[] {
    const db = getDb();
    try {
      const rows = db
        .prepare(
          `SELECT title, file_path, file_type, modified_at,
                  snippet(documents_fts, 1, '<mark>', '</mark>', '...', 32) as snippet,
                  rank
           FROM documents_fts
           WHERE documents_fts MATCH ?
           ORDER BY rank
           LIMIT ?`,
        )
        .all(query, limit) as Array<{
        title: string;
        file_path: string;
        file_type: string;
        modified_at: number;
        snippet: string;
        rank: number;
      }>;

      return rows.map((row) => ({
        title: row.title,
        filePath: row.file_path,
        fileType: row.file_type,
        snippet: row.snippet,
        modifiedAt: row.modified_at,
        score: -row.rank,
      }));
    } catch {
      // FTS5 query syntax error - fallback to LIKE search
      const rows = db
        .prepare(
          `SELECT title, file_path, file_type, modified_at, '' as snippet, 0 as rank
           FROM documents_fts
           WHERE content LIKE ?
           LIMIT ?`,
        )
        .all(`%${query}%`, limit) as Array<{
        title: string;
        file_path: string;
        file_type: string;
        modified_at: number;
        snippet: string;
        rank: number;
      }>;

      return rows.map((row) => ({
        title: row.title,
        filePath: row.file_path,
        fileType: row.file_type,
        snippet: row.snippet,
        modifiedAt: row.modified_at,
        score: 0,
      }));
    }
  }

  private async extractContent(filePath: string, ext: string): Promise<string> {
    switch (ext) {
      case '.txt':
      case '.md':
      case '.csv':
      case '.json':
        return fs.readFileSync(filePath, 'utf-8');
      case '.docx':
        return this.extractDocx(filePath);
      case '.pdf':
        return this.extractPdf(filePath);
      default:
        return '';
    }
  }

  private async extractDocx(filePath: string): Promise<string> {
    try {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } catch {
      return '';
    }
  }

  private async extractPdf(filePath: string): Promise<string> {
    try {
      const pdfParse = (await import('pdf-parse')).default;
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      return data.text;
    } catch {
      return '';
    }
  }
}

let searchInstance: LocalDocumentSearch | null = null;

export function getLocalSearch(): LocalDocumentSearch {
  if (!searchInstance) {
    searchInstance = new LocalDocumentSearch();
  }
  return searchInstance;
}
