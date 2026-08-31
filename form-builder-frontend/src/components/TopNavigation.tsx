import {
  TopNavBar,
  TopNavBarItems,
  Breadcrumb,
  Logo,
} from "@/components/ui";
import "./TopNavigation.css";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../store";

const TopNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [storyWindowWidth, setStoryWindowWidth] = useState(window.innerWidth);
  const currentForm = useAppSelector((state) => state.form.currentForm);
  const showAnalytics = useAppSelector((state) => state.analytics.showAnalytics);
  const { title } = currentForm;

  // Base navigation items
  const baseNavbarItems = [
    {
      displayName: "Builder",
      icon: "Dashboard",
      redirectUrl: "/builder",
      type: "REDIRECT" as const,
      id: "/builder",
    },
    {
      displayName: "Preview",
      icon: "Eye",
      redirectUrl: "/preview",
      type: "REDIRECT" as const,
      id: "/preview",
    },
    {
      displayName: "Embedded",
      icon: "CodeSecondary",
      redirectUrl: "/embedded",
      type: "REDIRECT" as const,
      id: "/embedded",
    },
  ];

  // Analytics-dependent items
  const analyticsItems = showAnalytics ? [
    {
      displayName: "Submissions",
      icon: "Layers",
      redirectUrl: "/submissions",
      type: "REDIRECT" as const,
      id: "/submissions",
    },
    {
      displayName: "Analytics",
      icon: "Analytics",
      redirectUrl: "/analytics",
      type: "REDIRECT" as const,
      id: "/analytics",
    },
  ] : [];

  // Always show Settings
  const settingsItem = {
      displayName: "Settings",
      icon: "Setting",
      redirectUrl: "/settings",
      type: "REDIRECT" as const,
      id: "/settings",
  };

  const navbarItems = [...baseNavbarItems, ...analyticsItems, settingsItem];

  const debounce = <T extends unknown[]>(
    func: (...args: T) => void,
    delay: number
  ) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: T) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  useEffect(() => {
    const updateWidth = debounce<[number]>((width: number) => {
      setStoryWindowWidth(Math.floor(width));
    }, 100);
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        updateWidth(width);
      }
    });
    resizeObserver.observe(document.body);
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const handleNavigate = (url: string) => {
    navigate(url);
  };

  interface ActionProps {
    action: string;
    displayName: string;
    icon: string;
    type: string;
  }

  const handleAction = (props: ActionProps) => {
  };

  if (location.pathname === "/") {
    return (
      <div className="top-navigation">
        <div className="top-navigation-logo-main">
          <Logo className="text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="top-navigation-container">
      <div className="top-navigation">
        <TopNavBar>
          <a href="/">
            <div className="top-navigation-logo-in-product">
              <Logo className="text-primary" />
            </div>
          </a>
          <div
            style={{ width: "2px", height: "20px", backgroundColor: "#DDE3EE", marginLeft: '12px' }}
          ></div>
          <TopNavBarItems
            navbarItems={navbarItems}
            onNavigate={handleNavigate}
            dynamicNavItemsWidth={storyWindowWidth - (75 + 60)}
            pathName={location.pathname}
            onAction={handleAction}
          />
        </TopNavBar>
      </div>
      <div className="top-navigation-breadcrumb">
        <Breadcrumb
          version="v2"
          breadcrumbItems={[
            {
              icon: { version: "v2", name: "Docs", size: "small" },
              name: title,
              path: "forms",
              action: () => {
                navigate("/");
                return undefined;
              },
              unLinkPresentItem: true,
            },
          ]}
          maxChar={28}
          isResponsive="ellipseFromLast"
        />
      </div>
    </div>
  );
};

export default TopNavigation;
