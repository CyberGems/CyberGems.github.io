---
title: 'Rotate, Crop and Fix a Photo Without Opening a Heavy Editor'
description: 'A sideways photo or a dark shot usually needs a quick fix, not a full editor. Learn how to rotate, crop and adjust with a live preview and a safe copy.'
category: 'media'
published: 2026-12-25
updated: 2026-12-25
readingTime: 5
keywords:
  - rotate photo
  - crop image
  - photo editor Windows
  - fix photo
  - CyberViewer
featured: false
app: cyberviewer
image: '/screenshots/cyberviewer/adjust-en.webp'
imageAlt: 'CyberViewer live image adjustments drawer showing brightness, contrast, saturation and blur sliders over the Nordic lighthouse photo.'
---

A sideways photo, a dark shot or an extra margin of background usually needs a quick fix, not a full editor. Opening a heavy program to rotate one image costs more time than the fix itself.

CyberViewer edits in place with a live preview and defaults to saving a copy, so the original stays safe. Rotation previews before it writes, and crop, resize and adjustments apply to a copy unless you turn the copy mode off.

## Rotate first, decide second

1. Press `Q` or `E` to rotate 90 degrees. The image previews in its new orientation and nothing is written yet.
2. Use the floating **Save** button to write it, or **Discard** to restore the original orientation.
3. Turn on **Save copy** beside the pending actions to create a deduplicated `_rotated.png` file instead. The source file stays unchanged.
4. `Ctrl+S` exports the current view to a new file when you want a different name.

Rotation autosave exists for people who never want the pending step, but it is off by default, so the first rotation is always a preview.

## Crop with the original intact

1. Press `C` and drag the frame to the region you want. Eight handles resize it, corner handles keep the aspect ratio.
2. Press `Enter` to apply. The result is a copy with the `_cropped` suffix by default, and the source image stays untouched.
3. Press `Escape` to cancel the crop mode without changing anything.

## Adjust with a live A/B preview

1. Press `J` to open Adjust and move the brightness, contrast, saturation and blur sliders. The preview updates over the main image.
2. Hold **A/B** to compare the original with the current preview, then release to return to the edited view.
3. Apply to a copy, or close with `Escape` to discard the preview.

Adjustments render at full resolution when you apply them. They do not touch the source until **Apply** is confirmed, so a preview you do not like costs nothing.

## Undo without fear

- Each tab keeps its own history of up to 12 states, independent of other tabs.
- `Ctrl+Z` and `Ctrl+Y` step back and forward, and Undo only changes what the viewer displays. It never writes the file automatically.
- Flips with `H` and `Shift+H` save immediately as a new `_flipped` file, so the original is preserved there too.

## Before you save

1. Check the preview at full size, not at fit. A crop that looks right small can cut a detail that only shows at 1:1.
2. Keep the original when metadata, animation, HDR or color accuracy matters. A normal save rewrites the file as PNG, and copy mode keeps the source.
3. Save a copy when the edit is experimental, and overwrite only when the original is already expendable.

A quick fix should stay quick. Preview first, save a copy by default, and keep the original until you know the edit is final.
