# CampusVerse

Deploys with no keys or URLs. Upload everything in this folder to GitHub.

## Vercel
Add New > Project > import the repository > Deploy. Leave the settings as they are.

## Render
New > Blueprint > pick the repository > Apply.

## Run on your computer
npm run build, then npm start, then open http://localhost:3000

## Google Sheet (optional, later)
Until this is set up, nothing is saved to a Sheet.
1. In a Google Sheet, open Extensions > Apps Script, paste Code.gs and change SECRET.
2. Deploy as a web app (Execute as: Me, access: Anyone) and copy the /exec URL.
3. In Vercel or Render, add environment variables SHEET_API_URL and SHEET_SECRET, then redeploy.

## Saved data
time, random player id, nickname, demo student id or guest, game day, event, detail.
Date of birth is not sent.

## Not done yet
The student login is still a demo check inside the game, not real authentication.
The server does not verify game events, so a player could send fake ones.
