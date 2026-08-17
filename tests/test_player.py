import os
import sys
import unittest
import tempfile
from unittest.mock import MagicMock, patch

os.environ["QT_QPA_PLATFORM"] = "offscreen"
from PySide6.QtWidgets import QApplication

# Ensure QApplication instance exists for Qt widgets
app = QApplication.instance() or QApplication(sys.argv)

from player.metadata import extract_metadata, TrackMetadata
from player.discord_rpc import DiscordRPCManager
from player.audio_engine import AudioEngine


class TestMetadata(unittest.TestCase):
    def test_extract_metadata_nonexistent_file(self):
        meta = extract_metadata("nonexistent_song.mp3")
        self.assertEqual(meta.title, "nonexistent_song")
        self.assertEqual(meta.artist, "Unknown Artist")
        self.assertEqual(meta.duration, 0.0)
        self.assertIsNone(meta.cover_bytes)

    def test_track_metadata_dataclass(self):
        track = TrackMetadata(
            file_path="/tmp/test.mp3",
            title="Test Song",
            artist="Test Artist",
            album="Test Album",
            duration=180.5
        )
        self.assertEqual(track.title, "Test Song")
        self.assertEqual(track.artist, "Test Artist")
        self.assertEqual(track.duration, 180.5)


class TestDiscordRPC(unittest.TestCase):
    def setUp(self):
        self.rpc = DiscordRPCManager(client_id="1234567890")

    def test_initial_state(self):
        self.assertEqual(self.rpc.client_id, "1234567890")
        self.assertTrue(self.rpc.enabled)
        self.assertFalse(self.rpc.connected)

    @patch("player.discord_rpc.Presence")
    def test_connect_success(self, mock_presence_cls):
        mock_presence = MagicMock()
        mock_presence_cls.return_value = mock_presence

        connected = self.rpc.connect()
        self.assertTrue(connected)
        self.assertTrue(self.rpc.connected)
        mock_presence.connect.assert_called_once()

    @patch("player.discord_rpc.Presence")
    def test_update_presence_playing(self, mock_presence_cls):
        mock_presence = MagicMock()
        mock_presence_cls.return_value = mock_presence
        self.rpc.connect()

        res = self.rpc.update_presence(
            title="Song Title",
            artist="Artist Name",
            duration=200.0,
            current_pos=50.0,
            is_playing=True,
            is_paused=False
        )

        self.assertTrue(res)
        mock_presence.update.assert_called_once()
        kwargs = mock_presence.update.call_args[1]
        self.assertEqual(kwargs["details"], "Song Title - Artist Name")
        self.assertIn("end", kwargs)

    @patch("player.discord_rpc.Presence")
    def test_update_presence_paused(self, mock_presence_cls):
        mock_presence = MagicMock()
        mock_presence_cls.return_value = mock_presence
        self.rpc.connect()

        res = self.rpc.update_presence(
            title="Paused Track",
            artist="Unknown Artist",
            duration=120.0,
            current_pos=10.0,
            is_playing=True,
            is_paused=True
        )

        self.assertTrue(res)
        kwargs = mock_presence.update.call_args[1]
        self.assertIn("Wstrzymano", kwargs["state"])


class TestAudioEngine(unittest.TestCase):
    def setUp(self):
        self.engine = AudioEngine()

    def test_initial_values(self):
        self.assertEqual(self.engine.playlist, [])
        self.assertEqual(self.engine.current_index, -1)
        self.assertFalse(self.engine.is_playing)
        self.assertFalse(self.engine.is_paused)

    def test_load_files(self):
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
            tf.write(b"fake audio data")
            tf_path = tf.name

        try:
            count = self.engine.load_files([tf_path])
            self.assertEqual(count, 1)
            self.assertEqual(len(self.engine.playlist), 1)
            self.assertEqual(self.engine.current_index, 0)
        finally:
            if os.path.exists(tf_path):
                os.remove(tf_path)

    def test_volume_control(self):
        self.engine.set_volume(50)
        self.assertEqual(self.engine.volume, 50)
        self.engine.set_volume(150)
        self.assertEqual(self.engine.volume, 100)
        self.engine.set_volume(-20)
        self.assertEqual(self.engine.volume, 0)


if __name__ == "__main__":
    unittest.main()
