import sys
import os
from PySide6.QtWidgets import QApplication
from player.gui import JulesPlayerWindow


def main():
    # Set offscreen platform if no X11/wayland display is attached
    if not os.environ.get("DISPLAY") and not os.environ.get("WAYLAND_DISPLAY"):
        os.environ["QT_QPA_PLATFORM"] = "offscreen"

    app = QApplication(sys.argv)
    app.setApplicationName("JulesPlayer")

    window = JulesPlayerWindow()
    window.show()

    sys.exit(app.exec())


if __name__ == "__main__":
    main()
