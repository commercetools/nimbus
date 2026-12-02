import { useAtom } from "jotai";
import { Suspense } from "react";
import { TabNav, type TabNavProps } from "@commercetools/nimbus";
import { menuAtom } from "@/atoms/menu";
import { findActiveSection } from "@/components/navigation/menu/shape-navigation";
import { useRouteInfo } from "@/hooks/use-route-info";

type SectionTabsProps = Omit<TabNavProps, "children" | "variant">;

/**
 * SectionTabs - The top-level sections as tabs, one per top-level `menu`
 * entry, e.g. Home, Components, Patterns. The tab of the section that holds
 * the current page is active. Other props go to `TabNav.Root`, for example the
 * `aria-label` and the layout.
 *
 * Uses the Nimbus `TabNav` component for route-based navigation. `TabNav.Item`
 * renders React Aria `<a>` links, which are intercepted by the app's
 * `NimbusProvider router={{ navigate }}` for client-side routing.
 */
export const SectionTabs = (props: SectionTabsProps) => {
  const [menu] = useAtom(menuAtom);
  const { baseRoute } = useRouteInfo();

  if (!menu || menu.length === 0) {
    return null;
  }

  const activeSection = findActiveSection(menu, baseRoute);

  return (
    <TabNav.Root variant="rounded" {...props}>
      {menu.map((item) => (
        <TabNav.Item
          key={item.id}
          href={`/${item.route}`}
          isCurrent={item.id === activeSection?.id}
        >
          {item.label}
        </TabNav.Item>
      ))}
    </TabNav.Root>
  );
};

/**
 * AppNavBarMenu - The section tabs in the top bar, from the `lg` breakpoint
 * up. Below it, the top bar has no room for them, and the drawer of
 * `MobileNav` shows them instead.
 */
export const AppNavBarMenu = () => (
  <SectionTabs
    aria-label="Main navigation"
    width="auto"
    display={{ base: "none", lg: "flex" }}
  />
);

/**
 * Suspense wrapper for AppNavBarMenu
 */
export const AppNavBarMenuWithSuspense = () => (
  <Suspense fallback={null}>
    <AppNavBarMenu />
  </Suspense>
);
