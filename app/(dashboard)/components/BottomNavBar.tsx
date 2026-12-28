"use client";
import { BottomNavigation, BottomNavigationAction } from "@mui/material";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MENU_ITEMS, NavItemIcon } from "../utilities/MenuUtilities";

export default function BottomNavBar() {
    const pathname = usePathname();
    const items = MENU_ITEMS.filter((val) => ["both", "bottomnavbar"].includes(val.view_type));
    const value = items.findIndex((val) => val.link === pathname);

    return (
        <BottomNavigation
            showLabels
            value={value}
            sx={{ borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default", flexShrink: 0 }}
        >
            {items.map((itemData, index) => (
                <BottomNavigationAction
                    key={itemData.id}
                    icon={<NavItemIcon selected={index === value} data={itemData} />}
                    LinkComponent={Link}
                    href={itemData.link!}
                    label={itemData.title}
                    sx={{ minWidth: 0, "& .MuiBottomNavigationAction-label": { fontSize: 11, mt: 0.25 } }}
                />
            ))}
        </BottomNavigation>
    );
}
