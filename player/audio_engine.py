import os
import sys
import logging
from typing import List, Optional, Tuple
from PySide6.QtCore import QObject, Signal, QUrl, QTimer
from PySide6.QtMultimedia import QMediaPlayer, QAudioOutput, QAudio

from player.metadata import extract_metadata, TrackMetadata

logger = logging.getLogger(__name__)

# Fallback mixer support with Pygame if SDL audio driver dummy is configured
try:
    import pygame
    # Configure pygame dummy audio if no soundcard hardware is attached (e.g., CI / headless)
    if "SDL_AUDIODRIVER" not in os.environ:
        os.environ["SDL_AUDIODRIVER"] = "dummy"
    pygame.mixer.init()
    PYGAME_MIXER_AVAILABLE = True
except Exception as e:
    logger.debug(f"Pygame mixer initialization skipped: {e}")
    PYGAME_MIXER_AVAILABLE = False


class AudioEngine(QObject):
    """
    Core audio playback engine managing track queue, playback controls (Play, Pause, Resume, Stop, Next, Previous),
    position updates, volume, and track metadata tracking.
    """

    position_changed = Signal(int)  # Current playback position in milliseconds
    duration_changed = Signal(int)  # Track duration in milliseconds
    track_changed = Signal(object)  # Emits TrackMetadata or None
    playback_state_changed = Signal(str)  # 'playing', 'paused', 'stopped'
    playlist_updated = Signal(list)  # List of TrackMetadata

    def __init__(self, parent: Optional[QObject] = None):
        super().__init__(parent)

        self.playlist: List[TrackMetadata] = []
        self.current_index: int = -1
        self.is_playing: bool = False
        self.is_paused: bool = False
        self.volume: int = 80  # 0 to 100

        # Try QMediaPlayer primary engine
        self._use_qplayer = True
        try:
            self.player = QMediaPlayer(self)
            self.audio_output = QAudioOutput(self)
            self.player.setAudioOutput(self.audio_output)
            self.audio_output.setVolume(self.volume / 100.0)

            # Signal connections
            self.player.positionChanged.connect(self._on_qplayer_position_changed)
            self.player.durationChanged.connect(self._on_qplayer_duration_changed)
            self.player.playbackStateChanged.connect(self._on_qplayer_state_changed)
        except Exception as e:
            logger.warning(f"QMediaPlayer failed to initialize ({e}), using Pygame/Virtual Audio Driver fallback.")
            self._use_qplayer = False

        # Internal simulation timer for fallback or precise UI synchronization
        self._fallback_position_ms = 0
        self._timer = QTimer(self)
        self._timer.setInterval(250)
        self._timer.timeout.connect(self._on_timer_tick)

    def load_folder(self, folder_path: str) -> int:
        """Scan folder for audio files (.mp3, .wav, .ogg, .flac, .m4a) and populate playlist."""
        supported_exts = {".mp3", ".wav", ".ogg", ".flac", ".m4a"}
        new_tracks: List[TrackMetadata] = []

        if not os.path.exists(folder_path):
            return 0

        for root, _, files in os.walk(folder_path):
            for file in sorted(files):
                ext = os.path.splitext(file)[1].lower()
                if ext in supported_exts:
                    full_path = os.path.join(root, file)
                    metadata = extract_metadata(full_path)
                    new_tracks.append(metadata)

        if new_tracks:
            self.playlist = new_tracks
            self.current_index = 0
            self.playlist_updated.emit(self.playlist)
            self.track_changed.emit(self.playlist[0])

        return len(new_tracks)

    def load_files(self, file_paths: List[str]) -> int:
        """Add individual files to playlist."""
        added = 0
        for path in file_paths:
            if os.path.exists(path):
                metadata = extract_metadata(path)
                self.playlist.append(metadata)
                added += 1

        if self.playlist and self.current_index == -1:
            self.current_index = 0

        if added > 0:
            self.playlist_updated.emit(self.playlist)
            if self.current_index >= 0 and self.current_index < len(self.playlist):
                self.track_changed.emit(self.playlist[self.current_index])

        return added

    def play(self, index: Optional[int] = None) -> None:
        """Play track at index, or resume current track if index is None."""
        if not self.playlist:
            return

        if index is not None:
            if 0 <= index < len(self.playlist):
                self.current_index = index
            else:
                return

        if self.current_index < 0 or self.current_index >= len(self.playlist):
            self.current_index = 0

        current_track = self.playlist[self.current_index]

        if self._use_qplayer:
            file_url = QUrl.fromLocalFile(current_track.file_path)
            self.player.setSource(file_url)
            self.player.play()
        else:
            if PYGAME_MIXER_AVAILABLE:
                try:
                    pygame.mixer.music.load(current_track.file_path)
                    pygame.mixer.music.play()
                except Exception as e:
                    logger.error(f"Pygame failed to play file: {e}")

        self.is_playing = True
        self.is_paused = False
        self._fallback_position_ms = 0
        self._timer.start()

        self.track_changed.emit(current_track)
        self.duration_changed.emit(int(current_track.duration * 1000))
        self.playback_state_changed.emit("playing")

    def pause(self) -> None:
        """Pause playback."""
        if not self.is_playing or self.is_paused:
            return

        if self._use_qplayer:
            self.player.pause()
        elif PYGAME_MIXER_AVAILABLE:
            try:
                pygame.mixer.music.pause()
            except Exception:
                pass

        self.is_playing = False
        self.is_paused = True
        self._timer.stop()
        self.playback_state_changed.emit("paused")

    def resume(self) -> None:
        """Resume playback if paused."""
        if not self.is_paused:
            if not self.is_playing and self.playlist:
                self.play()
            return

        if self._use_qplayer:
            self.player.play()
        elif PYGAME_MIXER_AVAILABLE:
            try:
                pygame.mixer.music.unpause()
            except Exception:
                pass

        self.is_playing = True
        self.is_paused = False
        self._timer.start()
        self.playback_state_changed.emit("playing")

    def stop(self) -> None:
        """Stop playback and reset position."""
        if self._use_qplayer:
            self.player.stop()
        elif PYGAME_MIXER_AVAILABLE:
            try:
                pygame.mixer.music.stop()
            except Exception:
                pass

        self.is_playing = False
        self.is_paused = False
        self._fallback_position_ms = 0
        self._timer.stop()
        self.position_changed.emit(0)
        self.playback_state_changed.emit("stopped")

    def next_track(self) -> None:
        """Play next track in playlist."""
        if not self.playlist:
            return
        self.current_index = (self.current_index + 1) % len(self.playlist)
        self.play(self.current_index)

    def previous_track(self) -> None:
        """Play previous track in playlist."""
        if not self.playlist:
            return
        self.current_index = (self.current_index - 1) % len(self.playlist)
        self.play(self.current_index)

    def set_volume(self, value: int) -> None:
        """Set volume (0 - 100)."""
        self.volume = max(0, min(100, value))
        if self._use_qplayer and self.audio_output:
            self.audio_output.setVolume(self.volume / 100.0)
        if PYGAME_MIXER_AVAILABLE:
            try:
                pygame.mixer.music.set_volume(self.volume / 100.0)
            except Exception:
                pass

    def seek(self, position_ms: int) -> None:
        """Seek to position in milliseconds."""
        self._fallback_position_ms = position_ms
        if self._use_qplayer:
            self.player.setPosition(position_ms)
        else:
            if PYGAME_MIXER_AVAILABLE and self.is_playing:
                try:
                    pygame.mixer.music.set_pos(position_ms / 1000.0)
                except Exception:
                    pass
        self.position_changed.emit(position_ms)

    def get_current_track(self) -> Optional[TrackMetadata]:
        """Return metadata of current playing track."""
        if 0 <= self.current_index < len(self.playlist):
            return self.playlist[self.current_index]
        return None

    def _on_qplayer_position_changed(self, position: int) -> None:
        """Callback for QMediaPlayer position changes."""
        self.position_changed.emit(position)

    def _on_qplayer_duration_changed(self, duration: int) -> None:
        """Callback for QMediaPlayer duration changes."""
        self.duration_changed.emit(duration)

    def _on_qplayer_state_changed(self, state: QMediaPlayer.PlaybackState) -> None:
        """Handle automatic track advancing when current track finishes."""
        if state == QMediaPlayer.PlaybackState.StoppedState and self.is_playing:
            # Track finished, auto advance to next
            if self.current_index < len(self.playlist) - 1:
                self.next_track()
            else:
                self.stop()

    def _on_timer_tick(self) -> None:
        """Internal timer update for position tracking or auto-advance fallback."""
        if self.is_playing and not self._use_qplayer:
            self._fallback_position_ms += 250
            track = self.get_current_track()
            if track and track.duration > 0:
                max_ms = int(track.duration * 1000)
                self.position_changed.emit(min(self._fallback_position_ms, max_ms))
                if self._fallback_position_ms >= max_ms:
                    if self.current_index < len(self.playlist) - 1:
                        self.next_track()
                    else:
                        self.stop()
