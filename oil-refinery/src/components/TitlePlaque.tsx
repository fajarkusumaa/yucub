import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { DISPLAY_FONT, PIXEL_FONT } from "../fonts";

type TitlePlaqueProps = {
  readonly headlineAccent: string;
  readonly anchorSubtext: string;
  readonly isCoverStill?: boolean;
};

const HAZARD_STRIPE_BG =
  "repeating-linear-gradient(-45deg, #facc15 0px, #facc15 16px, #111827 16px, #111827 32px)";

export const TitlePlaque: React.FC<TitlePlaqueProps> = ({
  headlineAccent,
  anchorSubtext,
  isCoverStill = false,
}) => {
  const frame = useCurrentFrame();

  // Visible during Hook (0..126) and Finale (1050..1140)
  const isHook = isCoverStill || frame < 132;
  const isFinale = !isCoverStill && frame >= 1048;

  if (!isHook && !isFinale) {
    return null;
  }

  const hookOpacity = isCoverStill
    ? 1
    : interpolate(frame, [116, 130], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const finaleEntry = interpolate(frame, [1048, 1064], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Seamless loop transition: in final 14 frames (1126..1140) morph back into Hook title!
  const loopToHook =
    !isCoverStill && frame >= 1126
      ? interpolate(frame, [1126, 1138], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const showOpeningCopy = isHook || loopToHook > 0.5;
  const boardOpacity = isHook ? hookOpacity : finaleEntry;
  const boardScale = isCoverStill
    ? 1
    : isHook
      ? 1
      : interpolate(frame, [1048, 1064], [0.9, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });

  const ctaOpacity =
    isFinale && !isCoverStill
      ? interpolate(frame, [1054, 1068, 1118, 1132], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <>
      {/* TOP HAZARD-STRIPE INDUSTRIAL PLAQUE */}
      <div
        style={{
          position: "absolute",
          top: 262,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: boardOpacity,
          scale: String(boardScale),
          zIndex: 25,
          pointerEvents: "none",
        }}
      >
        {/* Outer Steel Bezel */}
        <div
          style={{
            width: "100%",
            backgroundColor: "#eab308",
            border: "7px solid #090d1a",
            borderRadius: 18,
            padding: 10,
            boxShadow: "0 12px 0 #090d1a, 0 20px 34px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "stretch",
              border: "5px solid #090d1a",
              borderRadius: 10,
              overflow: "hidden",
              backgroundColor: "#fef9e7",
            }}
          >
            {/* Left Hazard Stripe Pillar */}
            <div
              style={{
                width: 38,
                background: HAZARD_STRIPE_BG,
                borderRight: "5px solid #090d1a",
              }}
            />

            {/* Main Headline Text */}
            <div
              style={{
                flex: 1,
                padding: "22px 20px 24px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              {showOpeningCopy ? (
                <>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 54,
                      lineHeight: 1.08,
                      color: "#0f172a",
                      letterSpacing: 1.5,
                    }}
                  >
                    HOW DOES AN
                  </div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 58,
                      lineHeight: 1.08,
                      color: "#0f172a",
                      letterSpacing: 1.5,
                      marginTop: 4,
                    }}
                  >
                    <span style={{ color: "#dc2626" }}>{headlineAccent}</span>{" "}
                    WORK?
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 48,
                      lineHeight: 1.1,
                      color: "#0f172a",
                      letterSpacing: 1.5,
                    }}
                  >
                    REFINERY OUTPUT:
                  </div>
                  <div
                    style={{
                      fontFamily: DISPLAY_FONT,
                      fontSize: 58,
                      lineHeight: 1.1,
                      color: "#dc2626",
                      letterSpacing: 1.5,
                      marginTop: 4,
                    }}
                  >
                    256 LITERS / SEC
                  </div>
                </>
              )}
            </div>

            {/* Right Hazard Stripe Pillar */}
            <div
              style={{
                width: 38,
                background: HAZARD_STRIPE_BG,
                borderLeft: "5px solid #090d1a",
              }}
            />
          </div>
        </div>

        {/* Hanging Steel Rods + Red Anchor Number Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: 560,
          }}
        >
          <div
            style={{
              width: 10,
              height: 18,
              backgroundColor: "#cbd5e1",
              borderLeft: "3px solid #090d1a",
              borderRight: "3px solid #090d1a",
            }}
          />
          <div
            style={{
              width: 10,
              height: 18,
              backgroundColor: "#cbd5e1",
              borderLeft: "3px solid #090d1a",
              borderRight: "3px solid #090d1a",
            }}
          />
        </div>

        <div
          style={{
            backgroundColor: "#dc2626",
            border: "6px solid #090d1a",
            borderRadius: 10,
            padding: "10px 28px",
            boxShadow: "0 8px 0 #090d1a",
            fontFamily: PIXEL_FONT,
            fontWeight: 700,
            fontSize: 27,
            color: "#fefce8",
            letterSpacing: 1,
            textAlign: "center",
            textShadow: "0 3px 0 #7f1d1d",
          }}
        >
          {showOpeningCopy ? anchorSubtext : "400°C FURNACE • 5 FUELS SORTED"}
        </div>
      </div>

      {/* FINALE GROUND STENCIL CTA PLATE */}
      {ctaOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 245,
            left: 84,
            right: 84,
            opacity: ctaOpacity,
            display: "flex",
            justifyContent: "center",
            zIndex: 25,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              backgroundColor: "#0f172a",
              border: "6px solid #facc15",
              outline: "6px solid #090d1a",
              borderRadius: 12,
              padding: "16px 28px",
              boxShadow: "0 10px 0 #090d1a",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: DISPLAY_FONT,
                fontSize: 36,
                color: "#facc15",
                letterSpacing: 1.5,
                lineHeight: 1.15,
              }}
            >
              FOLLOW FOR MORE
            </div>
          </div>
        </div>
      )}
    </>
  );
};
