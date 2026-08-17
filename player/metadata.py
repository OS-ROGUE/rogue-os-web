import os
from dataclasses import dataclass
from typing import Optional
import mutagen
from mutagen.id3 import ID3, APIC
from mutagen.mp4 import MP4
from mutagen.flac import FLAC
from mutagen.oggvorbis import OggVorbis


@dataclass
class TrackMetadata:
    file_path: str
    title: str
    artist: str
    album: str
    duration: float  # in seconds
    cover_bytes: Optional[bytes] = None
    cover_mime: Optional[str] = None


def extract_metadata(file_path: str) -> TrackMetadata:
    """
    Extract metadata (title, artist, album, duration, cover artwork)
    from local audio files (.mp3, .wav, .ogg, .flac, .m4a).
    Falls back gracefully to file name if tags are missing or file unreadable.
    """
    base_name = os.path.basename(file_path)
    filename_without_ext = os.path.splitext(base_name)[0]

    # Default values
    title = filename_without_ext
    artist = "Unknown Artist"
    album = "Unknown Album"
    duration = 0.0
    cover_bytes = None
    cover_mime = None

    if not os.path.exists(file_path):
        return TrackMetadata(
            file_path=file_path,
            title=title,
            artist=artist,
            album=album,
            duration=duration,
            cover_bytes=cover_bytes,
            cover_mime=cover_mime
        )

    try:
        audio = mutagen.File(file_path)
        if audio is not None and hasattr(audio, 'info') and audio.info is not None:
            duration = getattr(audio.info, 'length', 0.0) or 0.0

        ext = os.path.splitext(file_path)[1].lower()

        if ext == '.mp3':
            try:
                id3 = ID3(file_path)
                if 'TIT2' in id3 and id3['TIT2'].text:
                    title = str(id3['TIT2'].text[0])
                if 'TPE1' in id3 and id3['TPE1'].text:
                    artist = str(id3['TPE1'].text[0])
                if 'TALB' in id3 and id3['TALB'].text:
                    album = str(id3['TALB'].text[0])

                for key in id3.keys():
                    if key.startswith('APIC'):
                        apic: APIC = id3[key]
                        cover_bytes = apic.data
                        cover_mime = apic.mime or "image/jpeg"
                        break
            except Exception:
                pass

        elif ext == '.flac':
            try:
                flac = FLAC(file_path)
                if 'title' in flac and flac['title']:
                    title = flac['title'][0]
                if 'artist' in flac and flac['artist']:
                    artist = flac['artist'][0]
                if 'album' in flac and flac['album']:
                    album = flac['album'][0]
                if flac.pictures:
                    cover_bytes = flac.pictures[0].data
                    cover_mime = flac.pictures[0].mime or "image/jpeg"
            except Exception:
                pass

        elif ext in ('.m4a', '.mp4'):
            try:
                mp4 = MP4(file_path)
                if mp4.tags:
                    if '\xa9nam' in mp4.tags and mp4.tags['\xa9nam']:
                        title = mp4.tags['\xa9nam'][0]
                    if '\xa9ART' in mp4.tags and mp4.tags['\xa9ART']:
                        artist = mp4.tags['\xa9ART'][0]
                    if '\xa9alb' in mp4.tags and mp4.tags['\xa9alb']:
                        album = mp4.tags['\xa9alb'][0]
                    if 'covr' in mp4.tags and mp4.tags['covr']:
                        cover_bytes = bytes(mp4.tags['covr'][0])
                        cover_mime = "image/png" if mp4.tags['covr'][0].imageformat == MP4.MP4_COVER_FORMAT_PNG else "image/jpeg"
            except Exception:
                pass

        elif ext == '.ogg':
            try:
                ogg = OggVorbis(file_path)
                if 'title' in ogg and ogg['title']:
                    title = ogg['title'][0]
                if 'artist' in ogg and ogg['artist']:
                    artist = ogg['artist'][0]
                if 'album' in ogg and ogg['album']:
                    album = ogg['album'][0]
            except Exception:
                pass

        elif ext == '.wav':
            if audio is not None and hasattr(audio, 'tags') and audio.tags:
                tags = audio.tags
                if 'INAM' in tags:
                    title = str(tags['INAM'])
                if 'IART' in tags:
                    artist = str(tags['IART'])
                if 'IPRD' in tags:
                    album = str(tags['IPRD'])

    except Exception:
        pass

    return TrackMetadata(
        file_path=file_path,
        title=title,
        artist=artist,
        album=album,
        duration=duration,
        cover_bytes=cover_bytes,
        cover_mime=cover_mime
    )
