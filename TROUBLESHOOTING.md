# 🔧 Troubleshooting Guide

## ⚠️ Error: `window.__TAURI_IPC__ is not a function`

### Problem
This error occurs when the app is running in **browser mode** instead of **Tauri mode**.

### Why It Happens
- You ran `npm run dev` (Vite only) instead of `npm run tauri:dev` (Tauri + Vite)
- The Tauri backend hasn't started yet
- Viewing the app at `http://localhost:1420` in a regular browser

### ✅ Solution

**Stop the current process** (Ctrl+C in terminal) and run:

```powershell
npm run tauri:dev
```

This will:
1. Start the Vite dev server
2. Compile the Rust backend
3. Launch the desktop app window
4. Connect everything properly

### First Time Running?
The first `npm run tauri:dev` takes 2-5 minutes because it:
- Downloads Rust dependencies
- Compiles the entire Rust backend
- Builds the SQLite database integration

**Be patient!** Subsequent runs are much faster (10-30 seconds).

---

## 🐛 Error: NaN value in form

### Fixed!
The `total_months` field now has proper default value handling.

---

## 🚫 Tauri Build Failed

### Prerequisites Check

1. **Node.js installed?**
   ```powershell
   node --version
   # Should show v18+ or v20+
   ```

2. **Rust installed?**
   ```powershell
   cargo --version
   # Should show rustc version
   ```
   
   If not: https://rustup.rs/

3. **Visual Studio Build Tools? (Windows)**
   - Download: https://visualstudio.microsoft.com/downloads/
   - Install "Desktop development with C++" workload
   - Or use: `winget install Microsoft.VisualStudio.2022.BuildTools`

---

## 📁 Database Not Found

### Where is the database?

After first successful run, find it at:

**Windows:**
```
C:\Users\YourUsername\AppData\Roaming\gym-management\gym_management.db
```

**View AppData folder:**
```powershell
explorer %APPDATA%\gym-management
```

The database and images folder are **auto-created** on first run.

---

## 🔄 Hot Reload Not Working

### In Tauri Dev Mode:
- **React changes**: Auto-reload instantly
- **Rust changes**: Auto-recompile and restart (takes 10-30 seconds)
- **Config changes**: Requires full restart

### Manual Restart:
```powershell
# Stop: Ctrl+C
# Start again:
npm run tauri:dev
```

---

## 🎯 Quick Command Reference

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `npm install` | Install dependencies | First time, after git clone |
| `npm run tauri:dev` | **Development mode** | **Development and testing** |
| `npm run tauri:build` | Build installer | Creating production installer |
| `npm run dev` | Vite only (no Tauri) | Frontend testing only |

---

## 🚀 Correct Development Workflow

1. **First time setup:**
   ```powershell
   npm install
   ```

2. **Start development:**
   ```powershell
   npm run tauri:dev
   ```
   Wait for the desktop window to open (not browser!)

3. **Make changes:**
   - Edit React files in `src/`
   - Edit Rust files in `src-tauri/src/`
   - Save and watch auto-reload

4. **Test features:**
   - Add members
   - Search and filter
   - Mark attendance
   - All features work properly

5. **Build for production:**
   ```powershell
   npm run tauri:build
   ```

---

## ⚡ Performance Tips

### Slow Build?
- **First build**: 2-5 minutes (normal)
- **Subsequent builds**: 10-30 seconds
- **Release build**: 3-10 minutes (optimized)

### Speed up development:
- Use `npm run tauri:dev` not `npm run tauri:build`
- Only build release version when ready to distribute
- Keep terminal open between code changes

---

## 🆘 Still Having Issues?

### Check Terminal Output
Look for specific error messages:
- Rust compilation errors → Check `src-tauri/src/main.rs`
- npm errors → Try `npm clean-install`
- Port 1420 in use → Stop other dev servers

### Clean Rebuild
```powershell
# Clean everything
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force src-tauri\target

# Reinstall
npm install

# Try again
npm run tauri:dev
```

### Check Ports
Tauri uses port 1420. Make sure it's available:
```powershell
netstat -ano | findstr :1420
```

---

## ✅ Success Indicators

You know it's working when:
- ✅ Desktop window opens (not browser tab)
- ✅ "Gym Manager" title bar visible
- ✅ Dashboard shows statistics
- ✅ Can add/edit/delete members
- ✅ No error messages in console
- ✅ No warning banner at top

---

## 📖 Additional Resources

- **Tauri Docs**: https://tauri.app/v1/guides/
- **Project README**: See `README.md`
- **Installation Guide**: See `INSTALL.md`
- **Quick Start**: See `START_HERE.txt`

---

**Remember**: Always use `npm run tauri:dev` for development! 🚀
