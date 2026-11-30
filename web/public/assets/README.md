# Asset Pipeline — Manual Setup Required

The `assets/` directory should contain game assets from the parent project.

## Why is this empty?

On Windows, symbolic links require administrator privileges to create.
The build system expects assets at `public/assets/`.

## Option A: Create a Symlink (recommended)

Open a terminal **as Administrator** and run:

```cmd
mklink /D "C:\Users\Gabriel\Desktop\Projects\Oméga Orbital Port\web\public\assets" "C:\Users\Gabriel\Desktop\Projects\Oméga Orbital Port\assets"
```

## Option B: Copy Assets Manually

```cmd
xcopy "C:\Users\Gabriel\Desktop\Projects\Oméga Orbital Port\assets" "C:\Users\Gabriel\Desktop\Projects\Oméga Orbital Port\web\public\assets" /E /I /H
```

## Verification

After setup, the directory should contain subdirectories like:
- `sprites/` — ship, asteroid, and enemy images
- `fonts/` — monospace and game fonts
- `audio/` — music and sound effects
- `textures/` — UI elements, backgrounds
