# NEUROS native iOS foundation

This folder contains the first native SwiftUI app foundation. The existing PWA and backend remain untouched.

## Build in the cloud

The GitHub Actions workflow at `.github/workflows/ios-build.yml` uses a hosted macOS runner. It installs XcodeGen, generates the Xcode project from `project.yml`, and compiles the app for the iOS Simulator without signing.

## Next steps

1. Confirm the simulator build is green.
2. Connect the existing NEUROS CORE backend through a typed networking service.
3. Add native voice, camera, media and file workflows with iOS permissions.
4. Configure Apple signing and a device/TestFlight distribution route.

A simulator build is not yet an installable signed iPhone app. Device distribution requires Apple signing configuration.
