const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

// The only module that touches fs/UPLOAD_DIR paths directly. Every path stored in
// Mongo is relative to UPLOAD_DIR; callers never build absolute paths themselves.
// Kept as a small seam so local disk can be swapped for cloud storage later without
// touching any service that calls through here.

const SUBDIRS = ['pdfs', 'previews', 'thumbnails'];

function ensureUploadDirs() {
  for (const sub of SUBDIRS) {
    fs.mkdirSync(path.join(config.uploadDir, sub), { recursive: true });
  }
}

// Resolves a stored relative path to an absolute one, rejecting any path that would
// escape UPLOAD_DIR (e.g. via "../" segments) - relativePath can originate from a
// URL segment (the authenticated file-serving route), so it must never be trusted blindly.
function getAbsolutePath(relativePath) {
  const resolved = path.resolve(config.uploadDir, relativePath);
  const root = path.resolve(config.uploadDir) + path.sep;
  if (!resolved.startsWith(root)) {
    throw new ApiError(400, 'Invalid file path.', 'INVALID_PATH');
  }
  return resolved;
}

async function savePdf(buffer, calendarYearId) {
  const relativePath = path.join('pdfs', `${calendarYearId}-${crypto.randomUUID()}.pdf`);
  await fsp.writeFile(getAbsolutePath(relativePath), buffer);
  return relativePath.split(path.sep).join('/');
}

async function saveImage(buffer, subdir, filename) {
  const relativePath = path.join(subdir, filename);
  await fsp.writeFile(getAbsolutePath(relativePath), buffer);
  return relativePath.split(path.sep).join('/');
}

function readFile(relativePath) {
  return fs.createReadStream(getAbsolutePath(relativePath));
}

async function deleteFile(relativePath) {
  await fsp.rm(getAbsolutePath(relativePath), { force: true });
}

async function fileExists(relativePath) {
  try {
    await fsp.access(getAbsolutePath(relativePath));
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  ensureUploadDirs,
  getAbsolutePath,
  savePdf,
  saveImage,
  readFile,
  deleteFile,
  fileExists,
};
