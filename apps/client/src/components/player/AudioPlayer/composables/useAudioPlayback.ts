import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { resourcesService } from '@/services/resourcesService';
import { usePlayerStore } from '@/stores/player';

export function useAudioPlayback() {
  const audioFile = ref<HTMLAudioElement>();
  const player = usePlayerStore();
  const status = computed(() => {
    if (player.loading) return 'Loading audio…';
    if (player.buffering) return 'Buffering…';
    return 'Sample audio · MP3';
  });

  function loadAudioFile(source: string = resourcesService.testAudioUrl) {
    player.loadAudioFile(source);
  }

  function handleEnded() {
    player.setPlaying(false);
    player.setBuffering(false);
  }

  onMounted(() => {
    player.attach(audioFile.value ?? null);
    loadAudioFile();
  });

  onBeforeUnmount(() => {
    player.reset();
    player.attach(null);
  });

  return {
    ...storeToRefs(player),
    audio: audioFile,
    status,
    loadAudioFile,
    syncTime: player.syncTime,
    syncBuffered: player.syncBuffered,
    syncPreferences: player.syncPreferences,
    togglePlayback: player.togglePlayback,
    seek: player.seek,
    changeVolume: player.setVolume,
    toggleMute: player.toggleMute,
    handleEnded,
    handleError: player.playbackError,
    handleEmptied: player.resetTimeline,
    setPlaying: player.setPlaying,
    setLoading: player.setLoading,
    setBuffering: player.setBuffering
  };
}
