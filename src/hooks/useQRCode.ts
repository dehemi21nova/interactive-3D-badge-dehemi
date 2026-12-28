import { useEffect, useState } from "react";
import { generateQRCode } from "../utils/generateQRCode";

export function useQRCode(url: string) {
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    generateQRCode(url)
      .then((dataUrl) => {
        if (active) {
          setQrCode(dataUrl);
          setError("");
        }
      })
      .catch((err) => {
        console.error("QR generation failed:", err);

        if (active) {
          setError("Unable to generate QR code");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [url]);

  return { qrCode, loading, error };
}
