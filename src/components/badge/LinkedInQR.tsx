import { badgeConfig } from "../../config/badgeConfig";
import { useQRCode } from "../../hooks/useQRCode";

export default function LinkedInQR() {
  const { qrCode, loading, error } = useQRCode(
    badgeConfig.socialLinks.linkedin
  );

  if (loading) {
    return <p>Generating QR Code...</p>;
  }

  if (error) {
    return <p data-qr-error="true">{error}</p>;
  }

  return (
    <img
      src={qrCode}
      alt="Scan to connect with Dehemi on LinkedIn"
      width={200}
      height={200}
      style={{
        display: "block",
        borderRadius: "8px",
      }}
    />
  );
}
