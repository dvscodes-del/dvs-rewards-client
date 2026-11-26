import QRCode from "qrcode";

export async function generateQrDataUrl(
  text: string, 
  options?: QRCode.QRCodeToDataURLOptions
): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 600,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: "#080a09",
      light: "#ffffff",
    },
    ...options
  });
}
