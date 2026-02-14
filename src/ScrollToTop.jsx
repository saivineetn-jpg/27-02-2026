import { useLayoutEffect, useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  // Disable browser's automatic scroll restoration
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  const scrollToTop = () => {
    // Scroll window
    window.scrollTo(0, 0);
    // Scroll document elements
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    // Scroll dashboard content container (the actual scrollable area)
    const dashboardContent = document.querySelector('.dashboard-content');
    if (dashboardContent) {
      dashboardContent.scrollTop = 0;
    }
  };

  // Scroll to top on every route change (synchronous before paint)
  useLayoutEffect(() => {
    scrollToTop();
  }, [pathname]);

  // Scroll on initial mount
  useEffect(() => {
    scrollToTop();
  }, []);

  return null;
};

export default ScrollToTop;
