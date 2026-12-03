import { Flex, Box, Stack } from "@commercetools/nimbus";
import { Suspense } from "react";

import { ColorThemeMenu, ColorModeToggle } from "@/components/top-bar";
import { AppNavBarSearch } from "./components/app-nav-bar-search/app-nav-bar-search.tsx";
import { AppNavBarBrand } from "./components/app-nav-bar-brand.tsx";
import { AppNavBarMenuWithSuspense } from "./components/app-nav-bar-menu.tsx";
import { MobileNav } from "@/components/navigation/mobile-nav";

export const AppNavBar = () => {
  return (
    <Flex
      id="app-nav-bar"
      width="full"
      alignItems="center"
      justifyContent="space-between"
      px="400"
      py="100"
      minHeight="1400"
      // TODO: Remove this once we have a proper layout
      maxWidth="1280px"
    >
      {/* Left: Sidebar menu button + Logo + Search + Main Menu */}
      <Stack direction="row" gap="400" alignItems="center" flexShrink="0">
        <MobileNav />
        <AppNavBarBrand />
        <Suspense fallback={<Box>Loading search...</Box>}>
          <AppNavBarSearch />
        </Suspense>
        <AppNavBarMenuWithSuspense />
      </Stack>

      {/* Right: Color Mode + Color Theme */}
      <Stack direction="row" gap="400" alignItems="center" flexShrink="0">
        <ColorModeToggle />
        <ColorThemeMenu />
      </Stack>
    </Flex>
  );
};
