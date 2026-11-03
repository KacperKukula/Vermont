import { get } from '@/services/http';

export interface ResourceInfo {
  filename: string;
  mimeType: string;
  size: number;
}

export const resourcesService = {
  // Played directly by an <audio> element, which issues the Range requests itself.
  testAudioUrl: '/api/resources/test.mp3',

  getTestResourceInfo() {
    return get<ResourceInfo>('/resources/test.mp3/info');
  }
};
