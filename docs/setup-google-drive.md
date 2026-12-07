# Setting up Google Drive delivery

Rendered Videos and their Post Copy upload to a "Profech Videos – For Review" folder so you can watch them on your phone.
The app only gets access to files it creates itself (Drive scope `drive.file`), not the rest of your Drive.

1. Go to https://console.cloud.google.com, create a project (e.g. "Profech Video Studio").
2. **APIs & Services → Library**: enable **Google Drive API**.
3. **APIs & Services → OAuth consent screen**: External, add yourself as a test user. Then **Publish app**, so the sign-in doesn't expire after 7 days.
4. **Credentials → Create credentials → OAuth client ID → Desktop app.** Copy the client ID and secret into `.env` as `GDRIVE_CLIENT_ID` and `GDRIVE_CLIENT_SECRET`.
5. On your laptop run `npm run upload -- --auth`, open the link, sign in, and paste the printed `GDRIVE_REFRESH_TOKEN=…` line into `.env`.
6. The first upload creates the folder and prints `GDRIVE_REVIEW_FOLDER_ID=…`. Add that to `.env` too.

**Cloud sessions:** add the same four values as environment variables on your cloud environment. Note that environment variables are stored in plain text in the environment settings. If you'd rather not store them there, skip Drive in the cloud: Claude sends each Video to you in the chat instead.
