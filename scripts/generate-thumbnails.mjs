import { readFile } from 'node:fs/promises';

import { Storage } from '@google-cloud/storage';
import { glob } from 'glob';
import { JWT } from 'google-auth-library';
import matter from 'gray-matter';
import sharp from 'sharp';

import {
  LARGE_THUMBNAIL_SIZE,
  SMALL_THUMBNAIL_SIZE,
} from '../src/utils/thumbnailSizes.mjs';

const sizes = [...new Set([SMALL_THUMBNAIL_SIZE, LARGE_THUMBNAIL_SIZE])];
if (sizes.some((size) => !Number.isSafeInteger(size) || size <= 0)) {
  throw new Error('Thumbnail sizes must be positive integers');
}
let storage;
if (process.env.GOOGLE_CLOUD_CREDENTIALS) {
  let credentials;
  try {
    credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS);
  } catch {
    throw new Error(
      'GOOGLE_CLOUD_CREDENTIALS must contain valid service account JSON',
    );
  }
  if (
    credentials?.type !== 'service_account' ||
    !credentials.project_id ||
    !credentials.client_email ||
    !credentials.private_key
  ) {
    throw new Error(
      'GOOGLE_CLOUD_CREDENTIALS must include the service account project_id, client_email and private_key',
    );
  }
  const authClient = new JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ['https://www.googleapis.com/auth/devstorage.read_write'],
  });
  storage = new Storage({ projectId: credentials.project_id, authClient });
} else {
  storage = new Storage();
}
const images = new Set();

for (const file of await glob('content/around-the-world/**/*.md')) {
  const { data } = matter(await readFile(file, 'utf8'));
  if (data.thumb) images.add(data.thumb);
  if (data.images) {
    if (!Array.isArray(data.images))
      throw new Error(`Invalid images in ${file}`);
    for (const image of data.images) images.add(image);
  }
}

for (const file of await glob('content/my-work/{blog,talks}/**/*.md')) {
  const { data } = matter(await readFile(file, 'utf8'));
  if (data.coverUrl) images.add(data.coverUrl);
}

const byBucket = new Map();
for (const image of images) {
  const url = new URL(image);
  if (
    url.hostname !== 'storage.googleapis.com' ||
    url.protocol !== 'https:' ||
    url.search ||
    url.hash
  ) {
    throw new Error(`Unsupported Cloud Storage image URL: ${image}`);
  }
  const [bucket, ...segments] = url.pathname
    .slice(1)
    .split('/')
    .map(decodeURIComponent);
  const name = segments.join('/');
  if (!bucket || !name || !segments.at(-1))
    throw new Error(`Invalid image URL: ${image}`);
  if (!byBucket.has(bucket)) byBucket.set(bucket, new Set());
  byBucket.get(bucket).add(name);
}

for (const [bucketName, names] of byBucket) {
  const bucket = storage.bucket(bucketName);
  // List once per bucket instead of making a separate existence request for every thumbnail.
  const [files] = await bucket.getFiles();
  const existing = new Set(files.map((file) => file.name));
  const directories = new Set(
    [...names].map((name) => name.slice(0, name.lastIndexOf('/') + 1)),
  );
  const outdated = files.filter((file) => {
    const match = file.name.match(/^(.*\/)?_thumb-(\d+)x(\d+)\/[^/]+$/);
    if (
      !match ||
      !(
        file.name.startsWith('around-the-world/') ||
        directories.has(match[1] || '')
      )
    )
      return false;
    return !sizes.some(
      (size) => match[2] === String(size) && match[3] === String(size),
    );
  });
  const pending = [...names]
    .map((name) => {
      const slash = name.lastIndexOf('/');
      const prefix = slash < 0 ? '' : name.slice(0, slash + 1);
      const filename = name.slice(slash + 1);
      return {
        name,
        targets: sizes
          .map((size) => ({
            size,
            name: `${prefix}_thumb-${size}x${size}/${filename}`,
          }))
          .filter((target) => !existing.has(target.name)),
      };
    })
    .filter(({ targets }) => targets.length);
  const totalThumbnails = pending.reduce(
    (total, item) => total + item.targets.length,
    0,
  );
  console.log(
    `${bucketName}: ${totalThumbnails} thumbnails needed for ${pending.length} images`,
  );
  let completedThumbnails = 0;
  const creationProgress = () =>
    `${String(++completedThumbnails).padStart(String(totalThumbnails).length)}/${totalThumbnails}`;
  let next = 0;
  async function worker() {
    while (next < pending.length) {
      const { name, targets } = pending[next++];
      const [original] = await bucket.file(name).download();
      for (const target of targets) {
        const { data: thumbnail, info } = await sharp(original)
          .rotate()
          .resize(target.size, target.size, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .toBuffer({ resolveWithObject: true });
        try {
          await bucket.file(target.name).save(thumbnail, {
            resumable: false,
            metadata: {
              contentType: `image/${info.format === 'jpeg' ? 'jpeg' : info.format}`,
            },
            preconditionOpts: { ifGenerationMatch: 0 },
          });
          console.log(
            `${creationProgress()}: Created gs://${bucketName}/${target.name}`,
          );
        } catch (error) {
          // Another concurrent build may have created the same object.
          if (error.code !== 412) throw error;
          console.log(
            `${creationProgress()}: Already exists gs://${bucketName}/${target.name}`,
          );
        }
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(5, pending.length) }, worker),
  );

  console.log(`${bucketName}: removing ${outdated.length} outdated thumbnails`);
  let nextOutdated = 0;
  let completedDeletions = 0;
  const deletionProgress = () =>
    `${String(++completedDeletions).padStart(String(outdated.length).length)}/${outdated.length}`;
  async function cleanupWorker() {
    while (nextOutdated < outdated.length) {
      const file = outdated[nextOutdated++];
      try {
        await file.delete({ ifGenerationMatch: file.metadata.generation });
        console.log(
          `${deletionProgress()}: Deleted gs://${bucketName}/${file.name}`,
        );
      } catch (error) {
        // A concurrent build may have already removed this object.
        if (error.code !== 404) throw error;
        console.log(
          `${deletionProgress()}: Already deleted gs://${bucketName}/${file.name}`,
        );
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(5, outdated.length) }, cleanupWorker),
  );
}
