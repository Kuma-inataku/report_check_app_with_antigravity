import fs from 'node:fs/promises';
import path from 'node:path';

export async function saveFile(file: File): Promise<string> {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Simple sanitization
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${crypto.randomUUID()}-${safeName}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    // Ensure dir exists (redundant if mkdir -p was run, but safe)
    try {
        await fs.access(uploadDir);
    } catch {
        await fs.mkdir(uploadDir, { recursive: true });
    }

    const filepath = path.join(uploadDir, filename);

    await fs.writeFile(filepath, buffer);
    return `/uploads/${filename}`;
}
