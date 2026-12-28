"use client";
import { Stack, styled } from "@mui/material";

export const AuthStack = styled(Stack)(({ theme }) => ({
  minHeight: "100vh",
  width: "100%",
  alignItems: "center",
  justifyContent: "center",
  background: theme.palette.background.default,
  padding: theme.spacing(2),
}));
