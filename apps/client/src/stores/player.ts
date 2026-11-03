import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import type { Recording } from '@vermont/contracts';
import { useNotifications } from '@/composables/useNotifications';
import { catchError } from '@/utils/error';

export const usePlayerStore = defineStore('player', () => {
  /* File contains the current audio element */
  let file: HTMLAudioElement | null = null;
  
  const playing = ref(false);

  const loading = ref(false);

  const buffering = ref(false);

  /* Elapsed playback time in seconds */
  const elapsed = ref(0);

  /* Total duration of the audio in seconds */
  const duration = ref(0);

  /* Furthest buffered second of the range that contains the playback position */
  const bufferedEnd = ref(0);

  const volume = ref(0.8);
  const muted = ref(false);

  /* Speed of audio */
  const speed = ref(1);

  const { showError, clearError } = useNotifications();
  const busy = computed(() => loading.value || buffering.value);
  const volumeLevel = computed(() => muted.value ? 0 : volume.value * 100);

  function syncPreferences() {
    if (!file) return;
    file.volume = volume.value;
    file.muted = muted.value;
    file.playbackRate = speed.value;
  }

  watch([volume, muted, speed], syncPreferences, { flush: 'sync' });

  function attach(element: HTMLAudioElement | null) {
    file = element;
    syncPreferences();
  }

  function syncTime() {
    if (!file) return;
    elapsed.value = Number.isFinite(file.currentTime) ? file.currentTime : 0;
    duration.value = Number.isFinite(file.duration) ? file.duration : 0;
  }

  function syncBuffered() {
    if (!file) return;
    const { buffered, currentTime } = file;

    for (let index = 0; index < buffered.length; index++) {
      if (currentTime >= buffered.start(index) && currentTime <= buffered.end(index)) {
        bufferedEnd.value = buffered.end(index);
        return;
      }
    }
    bufferedEnd.value = currentTime;
  }

  function resetTimeline() {
    elapsed.value = 0;
    duration.value = 0;
    bufferedEnd.value = 0;
    buffering.value = false;
  }

  function setPlaying(value: boolean) {
    playing.value = value;
  }

  function setLoading(value: boolean) {
    loading.value = value;
  }

  function setBuffering(value: boolean) {
    buffering.value = value;
  }

  function playbackError(cause?: unknown) {
    loading.value = false;
    buffering.value = false;
    playing.value = false;
    showError(cause instanceof Error ? cause : 'The audio could not be played.');
  }

  function pause() {
    file?.pause();
    playing.value = false;
    buffering.value = false;
  }

  function loadAudioFile(source: string) {
    pause();
    clearError();
    resetTimeline();

    if (!file) return;
    loading.value = true;
    file.src = source;
    file.load();
    syncPreferences();
  }

  async function play() {
    if (!file || !file.src) return;
    clearError();

    const [error] = await catchError(file.play());
    // A pause or a new source interrupts a pending play() request; that is not a failure.
    if (error && error.name !== 'AbortError') playbackError(error);
  }

  async function togglePlayback() {
    if (playing.value) {
      pause();
      return;
    }
    await play();
  }

  function seek(seconds: number) {
    if (!file || !duration.value || !Number.isFinite(seconds)) return;
    file.currentTime = Math.min(duration.value, Math.max(0, seconds));
    syncTime();
  }

  function setVolume(value: number) {
    if (!Number.isFinite(value)) return;
    volume.value = Math.min(1, Math.max(0, value));
    muted.value = volume.value === 0;
  }

  function setSpeed(value: number) {
    if (!Number.isFinite(value) || value < 0.25 || value > 4) return;
    speed.value = value;
  }

  function toggleMute() {
    if (!volume.value) volume.value = 0.8;
    muted.value = !muted.value;
  }

  function reset() {
    pause();
    file?.removeAttribute('src');
    file?.load();
    loading.value = false;
    resetTimeline();
  }


  return {
    playing,
    loading,
    buffering,
    elapsed,
    duration,
    bufferedEnd,
    volume,
    muted,
    speed,
    busy,
    volumeLevel,
    attach,
    syncTime,
    syncBuffered,
    syncPreferences,
    resetTimeline,
    setPlaying,
    setLoading,
    setBuffering,
    playbackError,
    loadAudioFile,
    play,
    pause,
    togglePlayback,
    seek,
    setVolume,
    setSpeed,
    toggleMute,
    reset
  };
});
