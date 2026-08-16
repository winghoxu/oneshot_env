import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..');
const rootsToCheck = ['wiki', '.claude/skills'];

function listMarkdownFiles(relativeDir) {
  const absoluteDir = join(repoRoot, relativeDir);
  const files = [];

  for (const entry of readdirSync(absoluteDir, { withFileTypes: true })) {
    const absolutePath = join(absoluteDir, entry.name);
    const relativePath = absolutePath.slice(repoRoot.length + 1);

    if (entry.isDirectory()) {
      files.push(...listMarkdownFiles(relativePath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(relativePath);
    }
  }

  return files;
}

function proseLines(markdown) {
  const lines = markdown.split('\n');
  let inFence = false;

  return lines.flatMap((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return [];
    }
    return inFence ? [] : [{ line, number: index + 1 }];
  });
}

function localMarkdownLinks(file) {
  const markdown = readFileSync(join(repoRoot, file), 'utf8');
  const links = [];
  const linkPattern = /!?\[[^\]]+\]\(([^)\s]+)(?:\s+["'][^"']+["'])?\)/g;

  for (const { line, number } of proseLines(markdown)) {
    for (const match of line.matchAll(linkPattern)) {
      const target = match[1].trim();
      if (shouldIgnoreTarget(target)) continue;
      links.push({ file, line: number, target });
    }
  }

  return links;
}

function shouldIgnoreTarget(target) {
  return target.startsWith('#')
    || target.startsWith('<')
    || target.includes('<')
    || target === 'path.md'
    || target.startsWith('path.md#')
    || target === 'page.md'
    || target.startsWith('page.md#')
    || /^[a-z][a-z0-9+.-]*:/i.test(target);
}

function splitTarget(target) {
  const withoutQuery = target.split('?')[0];
  const [pathPart, anchor] = withoutQuery.split('#');
  return {
    pathPart: decodeURIComponent(pathPart),
    anchor: anchor ? decodeURIComponent(anchor) : '',
  };
}

function resolveLinkedFile(fromFile, targetPath) {
  const absolutePath = resolve(dirname(join(repoRoot, fromFile)), targetPath);
  if (!absolutePath.startsWith(repoRoot)) return '';
  if (existsSync(absolutePath) && statSync(absolutePath).isFile()) return absolutePath;
  if (existsSync(absolutePath) && statSync(absolutePath).isDirectory()) {
    const readme = join(absolutePath, 'README.md');
    if (existsSync(readme)) return readme;
  }
  if (!extname(absolutePath) && existsSync(`${absolutePath}.md`)) return `${absolutePath}.md`;
  return absolutePath;
}

function anchorsFor(markdownPath) {
  const markdown = readFileSync(markdownPath, 'utf8');
  return new Set(
    proseLines(markdown)
      .map(({ line }) => line.match(/^#{1,6}\s+(.+)$/)?.[1])
      .filter(Boolean)
      .map(anchorForHeading),
  );
}

function anchorForHeading(heading) {
  return heading
    .replace(/[*_`~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');
}

test('local Markdown links in wiki and skill docs resolve', () => {
  const failures = [];
  const markdownFiles = rootsToCheck.flatMap(listMarkdownFiles);

  for (const file of markdownFiles) {
    for (const link of localMarkdownLinks(file)) {
      const { pathPart, anchor } = splitTarget(link.target);
      const linkedFile = resolveLinkedFile(file, pathPart);

      if (!existsSync(linkedFile)) {
        failures.push(`${link.file}:${link.line} missing ${link.target}`);
        continue;
      }

      if (anchor && extname(linkedFile) === '.md' && !anchorsFor(linkedFile).has(anchor)) {
        failures.push(`${link.file}:${link.line} missing anchor ${link.target}`);
      }
    }
  }

  assert.deepEqual(failures, []);
});
