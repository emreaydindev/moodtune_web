"use client";
import { Button, IconButton, Stack, Tooltip } from "@mui/material";
import BookmarkAddOutlinedIcon from "@mui/icons-material/BookmarkAddOutlined";
import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { isInList, toggleInList, useLibrary, type LibraryList } from "@/lib/store";
import type { MediaSummary } from "@/lib/types";

const CONFIG: Record<LibraryList, { on: string; off: string; IconOn: typeof BookmarkAddedIcon; IconOff: typeof BookmarkAddedIcon }> = {
    watchlist: { on: "On your watchlist", off: "Add to watchlist", IconOn: BookmarkAddedIcon, IconOff: BookmarkAddOutlinedIcon },
    watched: { on: "Watched", off: "Mark as watched", IconOn: CheckCircleIcon, IconOff: CheckCircleOutlineIcon },
    favorites: { on: "Favourite", off: "Add to favourites", IconOn: FavoriteIcon, IconOff: FavoriteBorderIcon },
};

/** Title page actions: one main button for the watchlist, quieter ones for the rest. */
export default function LibraryButtons({ media }: { media: MediaSummary }) {
    const lib = useLibrary();
    const onWatchlist = isInList(lib, "watchlist", media);
    const watched = isInList(lib, "watched", media);
    const favourite = isInList(lib, "favorites", media);
    return (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            <Button
                variant="contained"
                startIcon={onWatchlist ? <BookmarkAddedIcon /> : <BookmarkAddOutlinedIcon />}
                onClick={() => toggleInList("watchlist", media)}
                aria-pressed={onWatchlist}
            >
                {onWatchlist ? "On your watchlist" : "Save to watchlist"}
            </Button>
            <Button color="inherit" onClick={() => toggleInList("watched", media)} aria-pressed={watched} startIcon={watched ? <CheckCircleIcon /> : <CheckCircleOutlineIcon />}>
                {watched ? "Watched" : "Mark watched"}
            </Button>
            <Button color="inherit" onClick={() => toggleInList("favorites", media)} aria-pressed={favourite} startIcon={favourite ? <FavoriteIcon /> : <FavoriteBorderIcon />}>
                Favourite
            </Button>
        </Stack>
    );
}

/** Small icon toggle used on posters. */
export function QuickListToggle({ media, list = "watchlist" }: { media: MediaSummary; list?: LibraryList }) {
    const lib = useLibrary();
    const active = isInList(lib, list, media);
    const { on, off, IconOn, IconOff } = CONFIG[list];
    return (
        <Tooltip title={active ? on : off}>
            <IconButton
                size="small"
                aria-label={active ? on : off}
                aria-pressed={active}
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleInList(list, media);
                }}
                sx={{ borderRadius: 1, p: 0.5, bgcolor: "rgba(12,12,14,0.72)", color: "#fff", "&:hover": { bgcolor: "rgba(12,12,14,0.9)" } }}
            >
                {active ? <IconOn fontSize="small" /> : <IconOff fontSize="small" />}
            </IconButton>
        </Tooltip>
    );
}
