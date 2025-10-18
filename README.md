# Gym Management Desktop App

A modern, cross-platform desktop application for managing gym members, built with Tauri and React.

## Features

- ✅ **Member Management**: Add, edit, delete, and view gym members
- 📊 **Dashboard**: Real-time statistics (total, active, expired, lifetime members)
- 🔍 **Search & Filter**: Search by name, phone, or registration number
- 📅 **Attendance Tracking**: Mark daily attendance for members
- 💾 **Local Storage**: SQLite database stored locally in app folder
- 🖼️ **Member Photos**: Store and display member pictures
- 🎨 **Modern UI**: Clean, responsive interface with soft colors
- 🚀 **No Dependencies**: Users don't need to install Python or Node.js

## Member Fields

Each member record includes:
- Registration Number
- Name
- Phone Number
- ID Card
- Joining Date
- Ending Date
- Payment Status (Paid/Pending/Partial)
- Total Months
- Lifetime Access
- Picture (optional)
- Attendance Records

## Installation

### For Users

1. Download the installer for your platform:
   - **Windows**: `gym-management_1.0.0_x64_en-US.msi` or `.exe`
   - **macOS**: `Gym Management_1.0.0_x64.dmg`
   - **Linux**: `gym-management_1.0.0_amd64.AppImage` or `.deb`

2. Run the installer
3. Launch the app - database and folders are created automatically on first run

### For Developers

#### Prerequisites

- Node.js 18+ and npm
- Rust 1.70+
- Platform-specific requirements:
  - **Windows**: Visual Studio C++ Build Tools
  - **macOS**: Xcode Command Line Tools
  - **Linux**: `webkit2gtk-4.0-dev`, `libgtk-3-dev`, and other dependencies

#### Setup

1. Install dependencies:
```bash
npm install
```

2. Run in development mode:
```bash
npm run tauri:dev
```

3. Build for production:
```bash
npm run tauri:build
```

The built installers will be in `src-tauri/target/release/bundle/`

## Building Installers

### Windows
- Creates `.msi` and `.exe` installers
- Location: `src-tauri/target/release/bundle/msi/` and `nsis/`

### macOS
- Creates `.dmg` installer
- Location: `src-tauri/target/release/bundle/dmg/`

### Linux
- Creates `.AppImage` and `.deb` packages
- Location: `src-tauri/target/release/bundle/appimage/` and `deb/`

## Database Location

The SQLite database and images are stored in:
- **Windows**: `%APPDATA%/gym-management/`
- **macOS**: `~/Library/Application Support/gym-management/`
- **Linux**: `~/.local/share/gym-management/`

## Usage

### Dashboard
- View statistics at a glance
- See recent members
- Quick overview of gym status

### Members
- Click "Add Member" to create new member records
- Edit or delete existing members
- Filter by Active, Expired, or Lifetime status
- Search by name, phone, or registration number

### Attendance
- Mark daily attendance for each member
- Only active members can be marked present
- Attendance history is stored per member

## Tech Stack

- **Frontend**: React 18, Vite
- **Backend**: Rust, Tauri
- **Database**: SQLite (rusqlite)
- **Icons**: Lucide React
- **Build**: Tauri CLI

## Why Tauri?

- **Small Size**: ~3-5 MB installers (vs 50-100 MB for Electron)
- **Fast**: Native performance with Rust backend
- **Secure**: Built-in security features
- **Cross-platform**: Windows, macOS, Linux from single codebase

## License

MIT License - feel free to use for your gym!

## Support

For issues or questions, please open an issue on GitHub.
