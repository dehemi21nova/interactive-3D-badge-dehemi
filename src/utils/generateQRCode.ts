import QRCode from "qrcode";

export async function generateQRCode(
  url: string
): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 512,
    margin: 4,
    errorCorrectionLevel: "H",
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
}
