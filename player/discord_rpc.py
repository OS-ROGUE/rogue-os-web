import time
import logging
from typing import Optional, Dict, Any

try:
    from pypresence import Presence
    PYPRESENCE_AVAILABLE = True
except ImportError:
    PYPRESENCE_AVAILABLE = False

logger = logging.getLogger(__name__)

# Default Application ID for JulesPlayer (can be overridden by user)
DEFAULT_CLIENT_ID = "1346000000000000000"


class DiscordRPCManager:
    """
    Manages Discord Rich Presence status using pypresence.
    Handles connection errors gracefully without blocking or crashing the music player.
    """

    def __init__(self, client_id: str = DEFAULT_CLIENT_ID, state_prefix: str = "Słucha z JulesPlayer"):
        self.client_id = client_id
        self.state_prefix = state_prefix
        self.large_image = "julesplayer_logo"
        self.large_text = "JulesPlayer Music Player"
        self.enabled = True
        self.connected = False
        self.RPC: Optional[Any] = None
        self._last_state: Optional[Dict[str, Any]] = None

    def connect(self) -> bool:
        """Attempt to connect to Discord client."""
        if not PYPRESENCE_AVAILABLE or not self.enabled:
            return False

        if self.connected and self.RPC:
            return True

        try:
            self.RPC = Presence(self.client_id)
            self.RPC.connect()
            self.connected = True
            logger.info("Connected to Discord RPC successfully.")
            return True
        except Exception as e:
            logger.debug(f"Could not connect to Discord RPC: {e}")
            self.connected = False
            self.RPC = None
            return False

    def update_presence(
        self,
        title: str,
        artist: str,
        duration: float = 0.0,
        current_pos: float = 0.0,
        is_playing: bool = True,
        is_paused: bool = False
    ) -> bool:
        """
        Update Discord status:
        - Details: Track Title - Artist (or Title if Artist unknown)
        - State: Custom prefix (e.g., Słucha z JulesPlayer) or [Wstrzymano]
        - Timestamps: Remaining time if playing
        - Large Image: player logo / custom art
        """
        if not self.enabled:
            self.clear()
            return False

        if not self.connected:
            if not self.connect():
                return False

        if not is_playing or is_paused:
            # If paused or stopped, update state or clear
            if is_paused:
                state_text = f"⏸ {self.state_prefix} (Wstrzymano)"
                details_text = f"{title} - {artist}" if artist and artist != "Unknown Artist" else title
                try:
                    self.RPC.update(
                        details=details_text[:128],
                        state=state_text[:128],
                        large_image=self.large_image,
                        large_text=self.large_text
                    )
                    return True
                except Exception as e:
                    logger.debug(f"Failed to update RPC on pause: {e}")
                    self.connected = False
                    return False
            else:
                self.clear()
                return True

        # When actively playing
        details_text = f"{title} - {artist}" if artist and artist != "Unknown Artist" else title
        state_text = f"▶ {self.state_prefix}"

        kwargs = {
            "details": details_text[:128],
            "state": state_text[:128],
            "large_image": self.large_image,
            "large_text": self.large_text,
        }

        # Calculate end timestamp for progress bar in Discord status
        if duration > 0 and current_pos >= 0:
            remaining = duration - current_pos
            if remaining > 0:
                end_time = int(time.time() + remaining)
                kwargs["end"] = end_time

        try:
            self.RPC.update(**kwargs)
            return True
        except Exception as e:
            logger.debug(f"Failed to update Discord RPC: {e}")
            self.connected = False
            return False

    def clear(self) -> None:
        """Clear Discord status when stopped or idle."""
        if self.connected and self.RPC:
            try:
                self.RPC.clear()
            except Exception as e:
                logger.debug(f"Failed to clear Discord RPC: {e}")
                self.connected = False

    def close(self) -> None:
        """Close connection to Discord RPC."""
        if self.RPC and self.connected:
            try:
                self.RPC.close()
            except Exception:
                pass
        self.connected = False
        self.RPC = None
