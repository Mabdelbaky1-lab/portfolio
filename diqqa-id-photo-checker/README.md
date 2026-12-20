# Diqqa (دِقّة): Smart ID Card Photo Checker

An Arabic (right-to-left) web app that checks people's photos before they are printed on ID and access cards. It flags photos that aren't print-ready, explains why, and crops the good ones to card size.

Built in Google AI Studio for the AI Ambassadors program (lecture: Introduction to AI Computer Vision, assignment 8).

**Live demo:** [open in Google AI Studio](https://ai.studio/apps/6cd52e93-0e20-44e0-96bc-4f0657d417b4?fullscreenApplet=true) (Google may ask you to sign in with any Google account). Click «جرّب بصور تجريبية» then «ابدأ الفحص» to see it work without your own photos.

![Landing page](screenshots/landing.jpg)

## The problem

Card production teams get dozens of photos from clients over WhatsApp and email. Many aren't print-ready: low resolution, busy background, tilted face, weak lighting or sunglasses. Checking them one by one is slow, and a bad photo that reaches the printer means a reprint and a delay.

## What it does

- **Batch upload** of JPG, PNG and WEBP photos, or three built-in sample portraits.
- **Local checks in the browser:** size in pixels against the minimum, file size, aspect ratio and average brightness.
- **AI check with Gemini** (server side): face count, centred and straight face, eyes visible, sunglasses or anything covering the face, background colour match, lighting, sharpness and a face bounding box.
- **A clear verdict** per photo: accepted, needs review or rejected, with a confidence score, notes and a recommendation in Arabic.
- **Results dashboard:** totals, a distribution bar and filters by status.
- **Auto-crop to 3:4** around the face, with a before and after preview.
- **Exports:** single cropped photos, a ZIP of all accepted photos, and a CSV report that opens in Arabic in Excel.
- **Ready WhatsApp message** for rejected photos, listing the reasons and the photo specs to send back.

## Screenshots

| Results with bounding boxes | Crop preview (before and after) |
| --- | --- |
| ![Results](screenshots/results.jpg) | ![Crop preview](screenshots/crop.jpg) |

| Mobile menu | Built in Google AI Studio |
| --- | --- |
| ![Mobile](screenshots/mobile.jpg) | ![AI Studio](screenshots/studio.jpg) |

## Tech

React 19, TypeScript, Vite 8, Tailwind CSS 4, an Express server with one API route (`/api/analyze`), the `@google/genai` SDK for Gemini, JSZip and lucide-react icons.

```text
diqqa-id-photo-checker/
├── server.ts                    Express server and the Gemini inspection API
├── index.html
├── src/
│   ├── App.tsx                  Landing page / workspace switch
│   ├── components/
│   │   ├── LandingPage.tsx      Hero, how it works, features, footer
│   │   ├── Navbar.tsx           Top bar with mobile menu
│   │   ├── HeroIdIllustration.tsx
│   │   ├── Workspace.tsx        Upload, settings, progress, summary, filters, exports
│   │   ├── PhotoCard.tsx        Per-photo result card with bounding box
│   │   ├── CropPreviewModal.tsx
│   │   └── Toast.tsx
│   ├── utils/imageProcessing.ts Pixel checks, 3:4 crop, ZIP, CSV, WhatsApp message
│   └── types/inspection.ts
├── PROMPT.md                    The prompts used to build and polish the app
└── screenshots/
```

## Run it locally

```bash
npm install
cp .env.example .env    # then put your Gemini API key in GEMINI_API_KEY
npm run dev             # http://localhost:3000
```

The three sample portraits were generated inside AI Studio and aren't in this repo (see `src/assets/images/README.md`). Uploading your own photos works without them. The server uses the model name AI Studio generated (`gemini-helium`); change it in `server.ts` if your key uses a different model.

## How it was built

1. Wrote a detailed Arabic description of the app, including a landing page ([PROMPT.md](PROMPT.md)).
2. Pasted it into Google AI Studio Build. Gemini generated the full app in under 3 minutes.
3. Tested 15 features by hand: sample photos, upload, an unsupported file, a photo with no face, the 3:4 crop, ZIP, CSV, the WhatsApp message and more.
4. Sent one polish request in the AI Studio chat: an Arabic plural fix, photo sizes shown in the right order, scroll to top, a mobile menu, a colour distribution bar and confirmation toasts.

## Computer vision ideas used

- **Pixels and resolution:** every photo's size in pixels is compared with the print minimum.
- **Face detection with a bounding box:** drawn green for accepted and red for rejected photos.
- **Separating the person from the background:** the same idea as background removal, used to judge background, lighting and sharpness.
- **Confidence scores:** each verdict comes with how sure the model is.
