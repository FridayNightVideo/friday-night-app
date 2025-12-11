import {Capacitor} from '@capacitor/core';
import {Barcode, BarcodeScanner} from '@capacitor-mlkit/barcode-scanning'
import {Log} from '@devfu/common';

// method to check if the barcode scanner feature is available on this device
export async function CapacitorScanEnabled(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return Promise.resolve(false);
  }
  return (await BarcodeScanner.isSupported()).supported;
}

// method to scan barcode or qr-code
export async function CapacitorScan(): Promise<Barcode[]> {
  const enabled = await CapacitorScanEnabled(); // checking if barcode or qr-code scanning is available on device
  if (!enabled) {
    return []; // returning empty array if barcode or qr-code scanning is unavailable on device
  }
  const granted = await RequestCameraPermissions(); // getting camera permissions for device
  if (!granted) {
    Log.e("No camera permission");
    return []; // returning empty array if camera is not allowed to be accessed on device
  }
  const { barcodes } = await BarcodeScanner.scan(); // scanning barcodes or qr-codes
  return barcodes; // returning barcodes or qr-codes
}

async function RequestCameraPermissions(): Promise<boolean> {
  const { camera } = await BarcodeScanner.requestPermissions();
  return camera === 'granted' || camera === 'limited';
}
