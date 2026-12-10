
import { useEffect, useRef } from "react";

export default function useScrollReveal({
  direction = "bottom",
  duration = 800,
  delay = 0,
  distance = 60,
  threshold = 0.15,
} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const directions = {
      bottom: `translateY(${distance}px)`,
      top: `translateY(-${distance}px)`,
      left: `translateX(-${distance}px)`,
      right: `translateX(${distance}px)`,
    };

    element.style.opacity = "0";
    element.style.transform = directions[direction] || directions.bottom;
    element.style.transition = "none";

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.style.transition =
            `opacity ${duration}ms ease, transform ${duration}ms ease`;

          element.style.transitionDelay = `${delay}ms`;
          element.style.opacity = "1";
          element.style.transform = "translate(0, 0)";
        } else {
          element.style.transition = "none";
          element.style.opacity = "0";
          element.style.transform =
            directions[direction] || directions.bottom;
        }
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [direction, duration, delay, distance, threshold]);

  return ref;
}
