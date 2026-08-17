import os
import sys
from PySide6.QtCore import Qt, QSize, QTimer
from PySide6.QtGui import QIcon, QPixmap, QImage, QFont, QColor
from PySide6.QtWidgets import (
    QMainWindow, QWidget, QVBoxLayout, QHBoxLayout, QLabel, QPushButton,
    QSlider, QListWidget, QListWidgetItem, QFileDialog, QFrame, QSplitter,
    QGraphicsDropShadowEffect, QStyle
)

from player.audio_engine import AudioEngine
from player.discord_rpc import DiscordRPCManager
from player.metadata import TrackMetadata

DARK_STYLESHEET = """
QMainWindow {
    background-color: #0f0f11;
    color: #f1f5f9;
}

QWidget {
    font-family: 'Segoe UI', Inter, Roboto, sans-serif;
    color: #e2e8f0;
}

/* Sidebar & Card Panels */
QFrame#sidebarPanel {
    background-color: #16161a;
    border-right: 1px solid #27272a;
}

QFrame#nowPlayingPanel {
    background-color: #18181c;
    border-radius: 12px;
    border: 1px solid #27272a;
}

QFrame#controlsPanel {
    background-color: #121215;
    border-top: 1px solid #27272a;
}

/* Header Labels */
QLabel#appTitle {
    font-size: 20px;
    font-weight: bold;
    color: #a855f7;
}

QLabel#trackTitle {
    font-size: 18px;
    font-weight: bold;
    color: #ffffff;
}

QLabel#trackArtist {
    font-size: 14px;
    color: #a1a1aa;
}

QLabel#timeLabel {
    font-size: 12px;
    color: #94a3b8;
    font-family: monospace;
}

/* Playlist Widget */
QListWidget#playlistView {
    background-color: #121215;
    border: 1px solid #27272a;
    border-radius: 8px;
    padding: 4px;
    outline: none;
}

QListWidget#playlistView::item {
    padding: 10px;
    border-radius: 6px;
    margin-bottom: 2px;
}

QListWidget#playlistView::item:hover {
    background-color: #27272a;
}

QListWidget#playlistView::item:selected {
    background-color: #3b0764;
    color: #f3e8ff;
    border: 1px solid #a855f7;
}

/* Buttons */
QPushButton {
    background-color: #27272a;
    color: #f8fafc;
    border: 1px solid #3f3f46;
    border-radius: 8px;
    padding: 8px 16px;
    font-weight: 600;
}

QPushButton:hover {
    background-color: #3f3f46;
    border-color: #52525b;
}

QPushButton:pressed {
    background-color: #18181b;
}

QPushButton#primaryBtn {
    background-color: #9333ea;
    color: #ffffff;
    border: none;
    border-radius: 20px;
    min-width: 40px;
    min-height: 40px;
    font-size: 16px;
}

QPushButton#primaryBtn:hover {
    background-color: #a855f7;
}

QPushButton#controlBtn {
    background-color: #27272a;
    border: 1px solid #3f3f46;
    border-radius: 18px;
    min-width: 36px;
    min-height: 36px;
    font-size: 14px;
}

QPushButton#controlBtn:hover {
    background-color: #3f3f46;
    border-color: #a855f7;
}

/* Sliders */
QSlider::groove:horizontal {
    border: none;
    height: 6px;
    background: #27272a;
    border-radius: 3px;
}

QSlider::sub-page:horizontal {
    background: #a855f7;
    border-radius: 3px;
}

QSlider::handle:horizontal {
    background: #f8fafc;
    border: 2px solid #a855f7;
    width: 14px;
    height: 14px;
    margin: -4px 0;
    border-radius: 7px;
}

QSlider::handle:horizontal:hover {
    background: #a855f7;
}
"""


class JulesPlayerWindow(QMainWindow):
    """
    Main JulesPlayer Application Window featuring Dark Mode theme, track artwork,
    controls, playlist management, and Discord Rich Presence integration.
    """

    def __init__(self):
        super().__init__()

        self.setWindowTitle("JulesPlayer - Desktop Music Player & Discord RPC")
        self.resize(900, 600)
        self.setMinimumSize(750, 500)

        self.audio_engine = AudioEngine(self)
        self.discord_rpc = DiscordRPCManager()

        self.user_is_seeking = False

        self._init_ui()
        self._connect_signals()

        # Connect RPC periodically or on track updates
        self.discord_rpc.connect()

    def _init_ui(self):
        self.setStyleSheet(DARK_STYLESHEET)

        main_widget = QWidget()
        self.setCentralWidget(main_widget)
        main_layout = QHBoxLayout(main_widget)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        # Splitter between Sidebar Playlist and Main Playing View
        splitter = QSplitter(Qt.Horizontal)
        main_layout.addWidget(splitter)

        # --- LEFT PANEL: Playlist & Library ---
        left_panel = QFrame()
        left_panel.setObjectName("sidebarPanel")
        left_layout = QVBoxLayout(left_panel)
        left_layout.setContentsMargins(16, 16, 16, 16)

        # App Title & RPC Indicator
        header_layout = QHBoxLayout()
        app_title = QLabel("🎵 JulesPlayer")
        app_title.setObjectName("appTitle")
        header_layout.addWidget(app_title)

        header_layout.addStretch()

        self.rpc_status_btn = QPushButton("Discord RPC")
        self.rpc_status_btn.setCheckable(True)
        self.rpc_status_btn.setChecked(True)
        self.rpc_status_btn.setToolTip("Toggle Discord Rich Presence Integration")
        header_layout.addWidget(self.rpc_status_btn)

        left_layout.addLayout(header_layout)

        # Buttons: Folder / Files
        btn_layout = QHBoxLayout()
        self.btn_load_folder = QPushButton("📂 Otwórz Folder")
        self.btn_load_files = QPushButton("➕ Dodaj Pliki")
        btn_layout.addWidget(self.btn_load_folder)
        btn_layout.addWidget(self.btn_load_files)
        left_layout.addLayout(btn_layout)

        # Playlist View
        playlist_label = QLabel("Biblioteka Utworów:")
        playlist_label.setStyleSheet("color: #94a3b8; font-weight: bold; margin-top: 8px;")
        left_layout.addWidget(playlist_label)

        self.playlist_widget = QListWidget()
        self.playlist_widget.setObjectName("playlistView")
        left_layout.addWidget(self.playlist_widget)

        splitter.addWidget(left_panel)

        # --- RIGHT PANEL: Active Track, Cover Art & Controls ---
        right_panel = QWidget()
        right_layout = QVBoxLayout(right_panel)
        right_layout.setContentsMargins(24, 24, 24, 16)

        # Cover Art & Track Metadata Container
        self.now_playing_frame = QFrame()
        self.now_playing_frame.setObjectName("nowPlayingPanel")
        np_layout = QVBoxLayout(self.now_playing_frame)
        np_layout.setContentsMargins(20, 20, 20, 20)
        np_layout.setAlignment(Qt.AlignCenter)

        # Artwork Image Label
        self.cover_label = QLabel()
        self.cover_label.setFixedSize(220, 220)
        self.cover_label.setStyleSheet("border-radius: 12px; background-color: #27272a;")
        self.cover_label.setAlignment(Qt.AlignCenter)
        self._set_default_cover()

        np_layout.addWidget(self.cover_label, alignment=Qt.AlignCenter)

        np_layout.addSpacing(16)

        # Track Title & Artist
        self.title_label = QLabel("Brak odtwarzanego utworu")
        self.title_label.setObjectName("trackTitle")
        self.title_label.setAlignment(Qt.AlignCenter)

        self.artist_label = QLabel("Wybierz piosenkę z listy")
        self.artist_label.setObjectName("trackArtist")
        self.artist_label.setAlignment(Qt.AlignCenter)

        np_layout.addWidget(self.title_label)
        np_layout.addWidget(self.artist_label)

        right_layout.addWidget(self.now_playing_frame, stretch=1)

        # --- BOTTOM CONTROLS ---
        controls_frame = QFrame()
        controls_frame.setObjectName("controlsPanel")
        controls_layout = QVBoxLayout(controls_frame)
        controls_layout.setContentsMargins(16, 12, 16, 12)

        # Progress Bar Slider & Time Labels
        progress_layout = QHBoxLayout()
        self.curr_time_label = QLabel("0:00")
        self.curr_time_label.setObjectName("timeLabel")

        self.progress_slider = QSlider(Qt.Horizontal)
        self.progress_slider.setRange(0, 1000)
        self.progress_slider.setValue(0)

        self.total_time_label = QLabel("0:00")
        self.total_time_label.setObjectName("timeLabel")

        progress_layout.addWidget(self.curr_time_label)
        progress_layout.addWidget(self.progress_slider, stretch=1)
        progress_layout.addWidget(self.total_time_label)

        controls_layout.addLayout(progress_layout)

        # Playback Control Buttons & Volume
        action_layout = QHBoxLayout()

        # Stop Button
        self.btn_stop = QPushButton("⏹ Stop")
        self.btn_stop.setObjectName("controlBtn")

        # Prev Button
        self.btn_prev = QPushButton("⏮ Przedni")
        self.btn_prev.setObjectName("controlBtn")

        # Play / Pause Main Button
        self.btn_play_pause = QPushButton("▶ Odtwarzaj")
        self.btn_play_pause.setObjectName("primaryBtn")

        # Next Button
        self.btn_next = QPushButton("⏭ Następny")
        self.btn_next.setObjectName("controlBtn")

        action_layout.addWidget(self.btn_stop)
        action_layout.addSpacing(10)
        action_layout.addWidget(self.btn_prev)
        action_layout.addWidget(self.btn_play_pause)
        action_layout.addWidget(self.btn_next)

        action_layout.addStretch()

        # Volume Controls
        vol_icon = QLabel("🔊")
        vol_icon.setStyleSheet("font-size: 16px; color: #a1a1aa;")
        self.volume_slider = QSlider(Qt.Horizontal)
        self.volume_slider.setRange(0, 100)
        self.volume_slider.setValue(80)
        self.volume_slider.setFixedWidth(100)

        action_layout.addWidget(vol_icon)
        action_layout.addWidget(self.volume_slider)

        controls_layout.addLayout(action_layout)

        right_layout.addWidget(controls_frame)

        splitter.addWidget(right_panel)
        splitter.setSizes([320, 580])

    def _set_default_cover(self):
        """Draw a sleek default music placeholder artwork."""
        pixmap = QPixmap(220, 220)
        pixmap.fill(QColor("#27272a"))
        self.cover_label.setPixmap(pixmap)
        self.cover_label.setText("🎵")
        self.cover_label.setStyleSheet(
            "border-radius: 12px; background-color: #27272a; font-size: 64px; color: #a855f7;"
        )

    def _connect_signals(self):
        # UI Button Events
        self.btn_load_folder.clicked.connect(self._on_load_folder_clicked)
        self.btn_load_files.clicked.connect(self._on_load_files_clicked)
        self.btn_play_pause.clicked.connect(self._on_play_pause_clicked)
        self.btn_stop.clicked.connect(self._on_stop_clicked)
        self.btn_next.clicked.connect(self.audio_engine.next_track)
        self.btn_prev.clicked.connect(self.audio_engine.previous_track)
        self.rpc_status_btn.toggled.connect(self._on_rpc_toggled)

        # Playlist item double click
        self.playlist_widget.itemDoubleClicked.connect(self._on_playlist_item_double_clicked)

        # Sliders
        self.volume_slider.valueChanged.connect(self.audio_engine.set_volume)
        self.progress_slider.sliderPressed.connect(self._on_seek_started)
        self.progress_slider.sliderReleased.connect(self._on_seek_finished)

        # Audio Engine Signals
        self.audio_engine.playlist_updated.connect(self._on_playlist_updated)
        self.audio_engine.track_changed.connect(self._on_track_changed)
        self.audio_engine.position_changed.connect(self._on_position_changed)
        self.audio_engine.duration_changed.connect(self._on_duration_changed)
        self.audio_engine.playback_state_changed.connect(self._on_playback_state_changed)

    # --- UI Handlers & Slots ---

    def _on_load_folder_clicked(self):
        folder = QFileDialog.getExistingDirectory(self, "Wybierz Folder z Muzyką")
        if folder:
            count = self.audio_engine.load_folder(folder)
            if count > 0:
                self.audio_engine.play(0)

    def _on_load_files_clicked(self):
        files, _ = QFileDialog.getOpenFileNames(
            self,
            "Wybierz Pliki Muzyczne",
            "",
            "Audio Files (*.mp3 *.wav *.ogg *.flac *.m4a)"
        )
        if files:
            count = self.audio_engine.load_files(files)
            if count > 0 and self.audio_engine.current_index == 0 and not self.audio_engine.is_playing:
                self.audio_engine.play(0)

    def _on_play_pause_clicked(self):
        if self.audio_engine.is_playing:
            self.audio_engine.pause()
        elif self.audio_engine.is_paused:
            self.audio_engine.resume()
        elif self.audio_engine.playlist:
            self.audio_engine.play()

    def _on_stop_clicked(self):
        self.audio_engine.stop()

    def _on_playlist_item_double_clicked(self, item: QListWidgetItem):
        index = self.playlist_widget.row(item)
        if index >= 0:
            self.audio_engine.play(index)

    def _on_seek_started(self):
        self.user_is_seeking = True

    def _on_seek_finished(self):
        position_ms = self.progress_slider.value()
        self.audio_engine.seek(position_ms)
        self.user_is_seeking = False

    def _on_rpc_toggled(self, checked: bool):
        self.discord_rpc.enabled = checked
        if not checked:
            self.discord_rpc.clear()
        else:
            self._update_discord_presence()

    def _on_playlist_updated(self, playlist):
        self.playlist_widget.clear()
        for idx, track in enumerate(playlist):
            item_str = f"{idx + 1}. {track.title} - {track.artist}"
            item = QListWidgetItem(item_str)
            self.playlist_widget.addItem(item)

    def _on_track_changed(self, track: TrackMetadata):
        if not track:
            self.title_label.setText("Brak odtwarzanego utworu")
            self.artist_label.setText("")
            self._set_default_cover()
            return

        self.title_label.setText(track.title)
        self.artist_label.setText(track.artist if track.artist else "Unknown Artist")

        # Select item in playlist view
        if 0 <= self.audio_engine.current_index < self.playlist_widget.count():
            self.playlist_widget.setCurrentRow(self.audio_engine.current_index)

        # Update Cover Art
        if track.cover_bytes:
            pixmap = QPixmap()
            if pixmap.loadFromData(track.cover_bytes):
                scaled = pixmap.scaled(220, 220, Qt.KeepAspectRatioByExpanding, Qt.SmoothTransformation)
                self.cover_label.setPixmap(scaled)
                self.cover_label.setText("")
                self.cover_label.setStyleSheet("border-radius: 12px; background-color: transparent;")
            else:
                self._set_default_cover()
        else:
            self._set_default_cover()

        self._update_discord_presence()

    def _on_position_changed(self, position_ms: int):
        if not self.user_is_seeking:
            self.progress_slider.setValue(position_ms)
            self.curr_time_label.setText(self._format_time(position_ms / 1000.0))

    def _on_duration_changed(self, duration_ms: int):
        self.progress_slider.setRange(0, duration_ms)
        self.total_time_label.setText(self._format_time(duration_ms / 1000.0))

    def _on_playback_state_changed(self, state: str):
        if state == "playing":
            self.btn_play_pause.setText("⏸ Pauza")
        elif state == "paused":
            self.btn_play_pause.setText("▶ Wznów")
        else:  # stopped
            self.btn_play_pause.setText("▶ Odtwarzaj")
            self.curr_time_label.setText("0:00")
            self.progress_slider.setValue(0)

        self._update_discord_presence()

    def _update_discord_presence(self):
        track = self.audio_engine.get_current_track()
        if not track or not self.discord_rpc.enabled:
            self.discord_rpc.clear()
            return

        curr_pos_sec = self.progress_slider.value() / 1000.0
        self.discord_rpc.update_presence(
            title=track.title,
            artist=track.artist,
            duration=track.duration,
            current_pos=curr_pos_sec,
            is_playing=self.audio_engine.is_playing,
            is_paused=self.audio_engine.is_paused
        )

    @staticmethod
    def _format_time(seconds: float) -> str:
        secs = int(seconds)
        mins = secs // 60
        rem_secs = secs % 60
        return f"{mins}:{rem_secs:02d}"

    def closeEvent(self, event):
        self.discord_rpc.clear()
        self.discord_rpc.close()
        super().closeEvent(event)
