import type { CartoonProject, ProjectBackupPayload } from '../types/project';

export function exportProjectToJsonFile(project: CartoonProject): void {
  const payload: ProjectBackupPayload = {
    format: '3d-cartoon-studio-backup',
    schemaVersion: 1,
    exportedAt: Date.now(),
    project,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const safeSlug = project.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u1780-\u17ff]+/gi, '-')
    .replace(/^-+|-+$/g, '') || 'cartoon-project';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeSlug}.3dcs.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseProjectBackupFile(file: File): Promise<CartoonProject> {
  const text = await file.text();
  const parsed: unknown = JSON.parse(text);

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as ProjectBackupPayload).format !== '3d-cartoon-studio-backup'
  ) {
    throw new Error('Unrecognized backup format');
  }

  const candidate = (parsed as ProjectBackupPayload).project;
  if (
    !candidate ||
    typeof candidate.title !== 'string' ||
    !Array.isArray(candidate.scenes)
  ) {
    throw new Error('Missing required project fields');
  }

  const now = Date.now();
  return {
    ...candidate,
    id: crypto.randomUUID ? crypto.randomUUID() : `proj-${now}`,
    createdAt: candidate.createdAt || now,
    updatedAt: now,
  };
}
