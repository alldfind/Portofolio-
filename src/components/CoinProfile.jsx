
import { useState } from "react";

export default function CoinProfile({
  frontImageUrl,
  backImageUrl,
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isLeaving, setIsLeaving] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setIsLeaving(false);

    setTilt({
      x: (0.5 - y) * 80,
      y: (x - 0.5) * 80,
    });
  };

  const handleMouseLeave = () => {
    setIsLeaving(true);
    setTilt({ x: 0, y: 0 });
  };

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  return (
    <div
      className="coin-scene"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Glow */}
      <div className="coin-glow" />

      {/* Orbit */}
      <div className="coin-orbit orbit-one" />
      <div className="coin-orbit orbit-two" />

      {/* Stars and Particles */}
      <div className="coin-decoration">
        <span className="coin-star star-one">✦</span>
        <span className="coin-star star-two">✧</span>
        <span className="coin-star star-three">✦</span>
        <span className="coin-star star-four">✧</span>

        <span className="coin-particle particle-one" />
        <span className="coin-particle particle-two" />
        <span className="coin-particle particle-three" />
        <span className="coin-particle particle-four" />
        <span className="coin-particle particle-five" />
        <span className="coin-particle particle-six" />
      </div>

      {/* Coin */}
      <div
        className={`coin-tilt ${isLeaving ? "return-center" : ""}`}
        style={{
          "--tilt-x": `${tilt.x}deg`,
          "--tilt-y": `${tilt.y}deg`,
        }}
      >
        <div
          className={`coin ${isFlipped ? "flipped" : ""}`}
          onClick={handleFlip}
          role="button"
          tabIndex={0}
          aria-label="Flip profile coin"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleFlip();
            }
          }}
        >
          {/* Front Side */}
          <div className="coin-face coin-front">
            <img
              src={frontImageUrl || "/images/images.jpeg"}
              alt="Profile front"
              draggable="false"
            />

            <div className="coin-shine" />
          </div>

          {/* Back Side */}
          <div className="coin-face coin-back">
            <img
              src={backImageUrl || "/images/imags.jpg"}
              alt="Profile back"
              draggable="false"
            />

            <div className="coin-shine" />
          </div>
        </div>
      </div>
    </div>
  );
}
