import { useEffect, useState } from "react";

function ScrollAssist() {
  const [showScrollAssist, setShowScrollAssist] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [isAtBottom, setIsAtBottom] = useState(false);

  // Stage 1: Track page scroll position
  useEffect(() => {
    let ticking = false;

    const updateScrollState = () => {
      const documentElement = document.documentElement;
      const scrollTop = window.scrollY || documentElement.scrollTop;
      const scrollHeight = documentElement.scrollHeight;
      const clientHeight = window.innerHeight || documentElement.clientHeight;

      const pageIsScrollable = scrollHeight > clientHeight + 160;
      const reachedTop = scrollTop < 120;
      const reachedBottom = scrollTop + clientHeight >= scrollHeight - 120;

      setShowScrollAssist(pageIsScrollable);
      setIsAtTop(reachedTop);
      setIsAtBottom(reachedBottom);
    };

    const handleScrollOrResize = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          ticking = false;
        });

        ticking = true;
      }
    };

    updateScrollState();

    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("load", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("load", handleScrollOrResize);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  };

  if (!showScrollAssist) {
    return null;
  }

  return (
    <div className="scroll-assist" aria-label="Page scroll controls">
      {!isAtTop && (
        <button
          type="button"
          className="scroll-assist-button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Go to top"
        >
          <i className="bi bi-arrow-up"></i>
        </button>
      )}

      {!isAtBottom && (
        <button
          type="button"
          className="scroll-assist-button"
          onClick={scrollToBottom}
          aria-label="Scroll to bottom"
          title="Go to bottom"
        >
          <i className="bi bi-arrow-down"></i>
        </button>
      )}
    </div>
  );
}

export default ScrollAssist;