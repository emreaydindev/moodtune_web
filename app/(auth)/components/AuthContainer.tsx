"use client"
import { styled } from "@mui/system";

export const AuthContainer = styled("div")(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "start",
    borderRadius: "8px",
    padding: "32px",
    width: "100%",
    maxWidth: "460px",
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    margin: "auto", 
}));