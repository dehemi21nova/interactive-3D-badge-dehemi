import {
  useEffect,
  useRef,
  useState,
  Suspense,
} from "react";

import { Canvas } from "@react-three/fiber";
import { toPng } from "html-to-image";

import BadgeFront from "./BadgeFront";
import BadgeBack from "./BadgeBack";
import BadgeScene from "./BadgeScene";

// Generate dynamic badge textures
async function generateBadgeTexture(
  element: HTMLElement
): Promise<string> {
  await document.fonts.ready;

  const images = Array.from(
    element.querySelectorAll("img")
  );

  await Promise.all(
    images.map((image) => image.decode())
  );

  return toPng(element, {
    pixelRatio: 3,
    cacheBust: false,
    width: 320,
    height: 460,
    backgroundColor: "transparent",
  });
}

export default function InteractiveBadge() {
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  const [textures, setTextures] = useState<{
    front: string;
    back: string;
  } | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let generating = false;

    async function generateTextures() {
      const front = frontRef.current;
      const back = backRef.current;

      if (!front || !back || generating || cancelled) return;

      // Surface QR failures instead of remaining in the loading state.
      const qrError = back.querySelector("[data-qr-error]");
      if (qrError) {
        setError(qrError.textContent || "Unable to generate QR code.");
        return;
      }

      // Wait until the QR code is available
      if (!back.querySelector("img")) return;

      generating = true;

      try {
        const frontTexture =
          await generateBadgeTexture(front);

        const backTexture =
          await generateBadgeTexture(back);

        if (!cancelled) {
          setTextures({
            front: frontTexture,
            back: backTexture,
          });

          setError("");
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError(
            "Failed to generate badge textures."
          );
        }
      } finally {
        generating = false;
      }
    }

    // Observe badge design changes
    const observer = new MutationObserver(() => {
      void generateTextures();
    });

    if (frontRef.current) {
      observer.observe(frontRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });
    }

    if (backRef.current) {
      observer.observe(backRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });
    }

    void generateTextures();

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className="interactive-badge-container"
      onContextMenu={(event) => event.preventDefault()}
    >
      {/* Hidden dynamic texture sources */}
      <div
        className="badge-texture-source"
        aria-hidden="true"
      >
        <div ref={frontRef}>
          <BadgeFront />
        </div>

        <div ref={backRef}>
          <BadgeBack />
        </div>
      </div>

      {/* Interactive 3D canvas */}
      {error ? (
        <p className="badge-loading">
          {error}
        </p>
      ) : textures ? (
        <Canvas
          camera={{
            position: [0, 1.5, 12],
            fov: 38,
          }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
          }}
        >
          <Suspense fallback={null}>
            <BadgeScene
              front={textures.front}
              back={textures.back}
            />
          </Suspense>
        </Canvas>
      ) : (
        <p className="badge-loading">
          Generating badge...
        </p>
      )}
    </div>
  );
}
