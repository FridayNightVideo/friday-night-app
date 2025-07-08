import {Capacitor} from '@capacitor/core';
import {Barcode, BarcodeScanner} from '@capacitor-mlkit/barcode-scanning'
import {Log} from '@devfu/common';

export async function CapacitorScanEnabled(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return Promise.resolve(false);
  }
  return (await BarcodeScanner.isSupported()).supported;
}

export async function CapacitorScan(): Promise<Barcode[]> {
  const enabled = await CapacitorScanEnabled();
  if (!enabled) {
    return [];
  }
  const granted = await RequestCameraPermissions();
  if (!granted) {
    Log.e("No camera permission");
    return [];
  }
  const { barcodes } = await BarcodeScanner.scan();
  return barcodes;
}

async function RequestCameraPermissions(): Promise<boolean> {
  const { camera } = await BarcodeScanner.requestPermissions();
  return camera === 'granted' || camera === 'limited';
}
