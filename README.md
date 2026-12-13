# ENS link

**One open-source app to find, identify and control Bluetooth headphones, speakers and smart TVs, whatever the brand.**

ENS link aims to be an alternative to closed, single-brand companion apps. It scans for nearby devices, recognizes what it can, and gives you the controls each device supports. Support for new devices is added through simple community-written profiles.

> **Status: early release (v1.1.0).** The interface and device-recognition engine are in place. Real-device control is still limited and will grow as community profiles are added. Expect rough edges and please report them.

## Features

- Radar-style Bluetooth Low Energy (BLE) scan with optional sound and haptic feedback when a device appears
- Device recognition: model, battery and connection info for known devices; a best guess of the device type for unknown ones
- Headphones and speakers: 10-band equalizer with presets, ANC / ambient mode, low-latency game mode, "find my headphones"
- TVs: on-screen remote, touchpad and keyboard input
- Rename your device (when the device allows it)
- Settings: language (English / Türkçe), sound and haptics, dark / light theme
- Community device profiles: adding a new model needs a JSON file, not code

## Download and install (Android)

1. Open the **[Releases](../../releases)** page of this repository and download `ens-link.apk` from the latest release.
   If there is no file there, go to **Actions** → the latest successful **Build APK** run → **Artifacts** → `ens-link-apk`.
2. Open the downloaded file on your phone and tap **Install**.
3. If Android asks, allow installing apps from this source. If Play Protect shows a warning, choose **Install anyway**. The APK is a test build signed with a debug key, which is why this warning appears.
4. Open ENS link and follow the short welcome screens.

**Requirements:** an Android phone with Bluetooth Low Energy. iOS is not supported yet.

## First launch and permissions

ENS link asks for Bluetooth permission so it can find and connect to nearby devices. On Android 11 and older, the system ties Bluetooth scanning to the location permission; ENS link does not collect or use your location.

If you skip the permission step, the app opens in **Demo mode**.

## Demo mode

Demo mode shows made-up devices so you can try the interface without any hardware. It is **off by default** and never mixes with real devices. You can turn it on or off in **Settings → Demo mode**.

## What to expect

- Equalizer, ANC, touch controls and similar features depend on each brand's own protocol. They work only for devices that have a verified community profile.
- Only devices that advertise over BLE are found. Classic-Bluetooth-only devices and Wi-Fi TV control are on the roadmap.
- Renaming works only if the device lets apps change its name.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Found a bug or a missing device?

Open an [issue](../../issues). For an unrecognized device, use the app's **Add to community library** button on the device card; it opens a pre-filled issue that contains only the device name, manufacturer ID and service UUIDs, never its hardware address.

## Contributing

The easiest way to help is to add a profile for a device you own. See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/PROFILE_SPEC.md](docs/PROFILE_SPEC.md).

## Build from source

Requirements: Node.js 20+, Git, and Android Studio for running on a device.

```bash
git clone https://github.com/ensyzwastaken/ens-link.git
cd ens-link
npm install
npx expo prebuild
npx expo run:android
```

Bluetooth does not work in emulators, so use a real phone. Pushing to `main` builds an APK with GitHub Actions; pushing a tag such as `v1.1.0` also attaches it to a release.

## License

See [LICENSE](LICENSE).
