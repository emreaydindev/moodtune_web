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

/** Full-size buttons for the title page. */
export default function LibraryButtons({ media }: { media: MediaSummary }) {
    const lib = useLibrary();
    return (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
            {(Object.keys(CONFIG) as LibraryList[]).map((list) => {
                const active = isInList(lib, list, media);
                const { on, off, IconOn, IconOff } = CONFIG[list];
                return (
                    <Button
                        key={list}
                        variant={active ? "contained" : "outlined"}
                        startIcon={active ? <IconOn /> : <IconOff />}
                        onClick={() => toggleInList(list, media)}
                        aria-pressed={active}
                        sx={{ fontWeight: 600 }}
                    >
                        {active ? on : off}
                    </Button>
                );
            })}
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
                sx={{ bgcolor: "rgba(0,0,0,0.55)", color: "#fff", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" } }}
            >
                {active ? <IconOn fontSize="small" /> : <IconOff fontSize="small" />}
            </IconButton>
        </Tooltip>
    );
}
