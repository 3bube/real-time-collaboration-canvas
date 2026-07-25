import { AssetSchema, PresignedUploadRequestSchema, PresignedUploadResponseSchema } from '../asset';

describe('AssetSchema', () => {
  it('accepts a valid image asset', () => {
    const result = AssetSchema.safeParse({
      id: 'asset_1',
      roomId: 'room_1',
      type: 'image',
      url: 'https://example.com/img.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
      uploadedBy: 'user_1',
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an unknown asset type', () => {
    const result = AssetSchema.safeParse({
      id: 'asset_1',
      roomId: 'room_1',
      type: 'video',
      url: 'https://example.com/vid.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 1024,
      uploadedBy: 'user_1',
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(false);
  });
});

describe('PresignedUploadRequestSchema', () => {
  it('accepts a valid presign request', () => {
    const result = PresignedUploadRequestSchema.safeParse({
      roomId: 'room_1',
      type: 'audio',
      mimeType: 'audio/webm',
      sizeBytes: 2048,
    });

    expect(result.success).toBe(true);
  });

  it('rejects a negative sizeBytes', () => {
    const result = PresignedUploadRequestSchema.safeParse({
      roomId: 'room_1',
      type: 'audio',
      mimeType: 'audio/webm',
      sizeBytes: -1,
    });

    expect(result.success).toBe(false);
  });
});

describe('PresignedUploadResponseSchema', () => {
  it('accepts a valid presign response', () => {
    const result = PresignedUploadResponseSchema.safeParse({
      uploadUrl: 'https://minio.local/bucket/key?signature=abc',
      assetUrl: 'https://minio.local/bucket/key',
    });

    expect(result.success).toBe(true);
  });
});
