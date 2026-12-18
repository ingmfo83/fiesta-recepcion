"use client";

import { QRCodeCanvas } from "qrcode.react";

export default function QRDisplay({ value }: { value: string }) {
  return <QRCodeCanvas value={value} size={256} level="H" includeMargin />;
}

