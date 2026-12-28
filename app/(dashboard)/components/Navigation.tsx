"use client";

import { useMediaQuery, useTheme } from "@mui/material";
import BottomNavBar from "./BottomNavBar";

/** Phones get a bottom bar; wider screens use the links in the top bar. */
export default function Navigation() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  return isMobile ? <BottomNavBar /> : null;
}
