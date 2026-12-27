import { describe, it, expect } from 'vitest';
import {
  VIDEO_STATUSES,
  MAX_TRANSCRIPT_CHARS,
  extractUrl,
  newVideoItem,
  buildStatusUpdate,
  parseStatusFilter,
} from './videoQueue.js';

describe('extractUrl', () => {
  it('returns a bare link as-is', () => {
    expect(extractUrl('https://www.tiktok.com/@cook/video/123')).toBe('https://www.tiktok.com/@cook/video/123');
  });

  it('pulls the link out of share text with a caption', () => {
    expect(extractUrl('Best ramen ever! 🍜 https://vm.tiktok.com/ZMabc123/ #recipe')).toBe('https://vm.tiktok.com/ZMabc123/');
  });

  it('drops trailing punctuation', () => {
    expect(extractUrl('watch this (https://youtu.be/xyz).')).toBe('https://youtu.be/xyz');
  });

  it('returns null when there is no link', () => {
    expect(extractUrl('just some words')).toBeNull();
    expect(extractUrl(null)).toBeNull();
  });
});

describe('newVideoItem', () => {
  it('builds a queued item with the url and the original text', () => {
    const item = newVideoItem('Look https://instagram.com/reel/abc', 1000);
    expect(item).toMatchObject({
      url: 'https://instagram.com/reel/abc',
      sourceText: 'Look https://instagram.com/reel/abc',
      status: 'queued',
      createdAt: 1000,
      updatedAt: 1000,
      transcript: null,
      transcriptPath: null,
      resultPath: null,
      error: null,
    });
    expect(item.id).toMatch(/^v_/);
  });

  it('keeps text with no link, url null, so nothing shared is lost', () => {
    const item = newVideoItem('no link here', 1);
    expect(item.url).toBeNull();
    expect(item.sourceText).toBe('no link here');
  });

  it('gives each item its own id', () => {
    expect(newVideoItem('a', 1).id).not.toBe(newVideoItem('a', 1).id);
  });
});

describe('buildStatusUpdate', () => {
  it('accepts every status', () => {
    for (const status of VIDEO_STATUSES) {
      expect(buildStatusUpdate({ id: 'v_1', status }, 5)).toEqual({ id: 'v_1', update: { status, updatedAt: 5 } });
    }
  });

  it('carries transcript, paths and error through', () => {
    const r = buildStatusUpdate({ id: 'v_1', status: 'transcribed', transcript: 'hello', transcriptPath: 'G:/t.txt', resultPath: 'G:/r.md', error: null }, 5);
    expect(r.update).toEqual({ status: 'transcribed', updatedAt: 5, transcript: 'hello', transcriptPath: 'G:/t.txt', resultPath: 'G:/r.md', error: null });
  });

  it('ignores fields it does not know', () => {
    expect(buildStatusUpdate({ id: 'v_1', status: 'done', createdAt: 0, url: 'x' }, 5).update).toEqual({ status: 'done', updatedAt: 5 });
  });

  it('rejects a missing id, a bad status, or a non-string field', () => {
    expect(buildStatusUpdate({ status: 'done' }).error).toMatch(/id/);
    expect(buildStatusUpdate({ id: 'v_1', status: 'finished' }).error).toMatch(/status/);
    expect(buildStatusUpdate({ id: 'v_1', status: 'done', transcript: 42 }).error).toMatch(/transcript/);
    expect(buildStatusUpdate(null).error).toBeTruthy();
    expect(buildStatusUpdate([]).error).toBeTruthy();
  });

  it('rejects a transcript too big for one Firestore document', () => {
    const r = buildStatusUpdate({ id: 'v_1', status: 'transcribed', transcript: 'a'.repeat(MAX_TRANSCRIPT_CHARS + 1) });
    expect(r.error).toMatch(/transcriptPath/);
  });
});

describe('parseStatusFilter', () => {
  it('defaults to queued', () => {
    expect(parseStatusFilter(undefined)).toBe('queued');
    expect(parseStatusFilter('')).toBe('queued');
  });

  it('accepts a known status or all', () => {
    expect(parseStatusFilter('failed')).toBe('failed');
    expect(parseStatusFilter('all')).toBe('all');
  });

  it('returns null for anything else', () => {
    expect(parseStatusFilter('nope')).toBeNull();
  });
});
