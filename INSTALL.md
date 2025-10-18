# Installation and Build Instructions

## Quick Start

### 1. Install Dependencies

```powershell
npm install
```

### 2. Install Rust (if not already installed)

Download and install from: https://rustup.rs/

Or use:
```powershell
winget install Rustlang.Rustup
```

### 3. Run Development Mode

```powershell
npm run tauri:dev
```

This will:
- Start the Vite dev server
- Compile the Rust backend
- Launch the app in development mode
- Auto-reload on code changes

### 4. Build for Production

```powershell
npm run tauri:build
```

Installers will be created in:
- Windows: `src-tauri\target\release\bundle\msi\` and `nsis\`

## Icon Setup

The app needs icons in `src-tauri/icons/` directory:
- 32x32.png
- 128x128.png
- 128x128@2x.png
- icon.ico (for Windows)
- icon.icns (for macOS)

You can:
1. Use the Tauri icon generator: https://tauri.app/v1/guides/features/icons
2. Or use an online icon generator with your logo
3. Or temporarily use default icons (Tauri will generate them)

## Troubleshooting

### Windows Build Issues

If you encounter build errors, install:
- Visual Studio Build Tools 2022 with C++ development workload
- Or Visual Studio Community 2022

```powershell
winget install Microsoft.VisualStudio.2022.BuildTools
```

### Database Location

After first run, database will be at:
```
C:\Users\YourUsername\AppData\Roaming\gym-management\gym_management.db
```

Images folder:
```
C:\Users\YourUsername\AppData\Roaming\gym-management\images\
```

## Features to Test

1. **Dashboard**: View statistics
2. **Add Member**: Create new member with all fields
3. **Search**: Test search by name, phone, registration number
4. **Filter**: Filter by Active, Expired, Lifetime status
5. **Edit**: Update member information
6. **Delete**: Remove a member
7. **Attendance**: Mark members present

## Build Sizes (Approximate)

- **Development build**: ~10-15 MB
- **Release build**: ~3-5 MB installer
- **Installed size**: ~8-12 MB

## Supported Windows Versions

- Windows 10 (1809 or later)
- Windows 11

## Next Steps

1. Customize the UI colors in `src/App.css`
2. Add your gym logo/branding
3. Modify member fields if needed
4. Add reports or additional features
5. Create installers for distribution

## Distribution

Once built, share the installer file:
- `gym-management_1.0.0_x64_en-US.msi` (recommended)
- Or `.exe` from nsis folder

Users just download and install - no other dependencies needed!
