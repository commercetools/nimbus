import { useEffect, useState } from "react";
import { Box, Drawer, Icon, IconButton } from "@commercetools/nimbus";
import { Menu as MenuIcon } from "@commercetools/nimbus-icons";
import { Menu } from "@/components/navigation/menu";
import { SectionTabs } from "@/components/navigation/app-nav-bar/components/app-nav-bar-menu";
import { useRouteInfo } from "@/hooks/use-route-info";

/**
 * Navigation for narrow screens. Below the `lg` breakpoint the app frame hides
 * the sidebar and the top bar hides the section tabs, so this shows a menu
 * button in the top bar. It opens a drawer with the section tabs and, below
 * them, the menu of the current section. The drawer closes when the route
 * changes.
 */
export const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { baseRoute } = useRouteInfo();

  useEffect(() => {
    setIsOpen(false);
  }, [baseRoute]);

  return (
    <Box display={{ base: "block", lg: "none" }}>
      <IconButton
        aria-label="Open navigation"
        size="xs"
        variant="ghost"
        onClick={() => setIsOpen(true)}
      >
        <Icon as={MenuIcon} slot="icon" />
      </IconButton>
      <Drawer.Root isOpen={isOpen} onOpenChange={setIsOpen} placement="left">
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Navigation</Drawer.Title>
            <Drawer.CloseTrigger />
          </Drawer.Header>
          <Drawer.Body>
            <SectionTabs aria-label="Sections" flexWrap="wrap" mb="600" />
            <Menu />
          </Drawer.Body>
        </Drawer.Content>
      </Drawer.Root>
    </Box>
  );
};
