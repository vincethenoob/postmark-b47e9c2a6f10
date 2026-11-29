# Happy Birthday, Mama Cherry

A static birthday letter and family album. Open `index.html` to preview it. There are no dependencies to install and no build step. The site loads Google Fonts when available and uses local fallback fonts when offline.

## Personalize the gift

Edit `CONFIG` at the top of `script.js`. Set `recipient` and `language` (`en`, `ceb` for Bisaya, or `tl` for Tagalog) and edit the text under `copy`. The `{recipient}` token in `copy` resolves to the current recipient name. Update each entry in `letters` with the sibling’s name, language and paragraphs. Shyra’s and Bryll’s letters are editable drafts. Edit the closing signature and the names shown on the videos separately. Update `reasons` to change the messages shown by “Another reason.”

| Your file | Save it as |
| --- | --- |
| `mama 23.jpg` (Mama’s portrait) | `images/mama-01.jpg` |
| `mama 1.jpg` (family collage) | `images/family-01.jpg` |
| More photos of Mama | `images/mama-02.jpg`, `images/mama-03.jpg`, and so on |
| More photos of your family together | `images/family-02.jpg`, `images/family-03.jpg`, and so on |
| Vincent’s “My message” video | `videos/greeting-1.mp4` |
| “shyra and bryll” video | `videos/greeting-2.mp4` |
| Frames from Vincent’s and the siblings’ videos | `videos/greeting-1.jpg` and `videos/greeting-2.jpg` |
| Your background music as MP3 | `audio/song.mp3` |

Keep all names lowercase. Convert HEIC, PNG, or MOV files to the intended format before naming them. To add a photo, add one line to `CONFIG.photos` with an accurate description for screen readers and a caption for Mama.

```js
{ file: "images/family-02.jpg", alt: "Mama Cherry with her family", caption: "Together at home." },
```

A missing photo displays a blossom placeholder. The ZIP includes both supplied videos, their posters, both supplied photos, and an original quiet music-box loop. Replace `audio/song.mp3` with an MP3 of your choice or set `audio: ""` to disable the record player.

## Prepare the media

Aim for **under 25 MB per video** (under 25,000,000 bytes). Find the clip duration in seconds with FFprobe:

```sh
ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "My message.mp4"
```

For each video, use a video bitrate in kbps of `floor(190000 / duration_in_seconds) - 96`. The budget leaves room for the AAC audio and MP4 overhead. For example, for a 120-second video use roughly `1480k`. Replace both occurrences of `1480k` below with the calculated bitrate. These commands keep landscape within 1280 × 720, portrait within 720 × 1280, round both dimensions to even numbers, and do not upscale. Use the same input, filter, and bitrate in both passes. `NUL` is the null output on Windows. Use `/dev/null` on macOS and Linux.

```sh
ffmpeg -y -i "My message.mp4" -vf "scale=w='min(iw,if(gte(iw,ih),1280,720))':h='min(ih,if(gte(iw,ih),720,1280))':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1" -c:v libx264 -preset medium -b:v 1480k -pass 1 -an -f null NUL
ffmpeg -y -i "My message.mp4" -vf "scale=w='min(iw,if(gte(iw,ih),1280,720))':h='min(ih,if(gte(iw,ih),720,1280))':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1" -c:v libx264 -preset medium -b:v 1480k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "videos/greeting-1.mp4"
```

Repeat for `greeting-2.mp4`. Check the resulting size. If it is still above 25 MB, lower the bitrate and repeat both passes. For a long clip that needs a very low bitrate, shorten it or reduce the resolution to preserve picture quality.

Resize photos to a maximum width of 1600 px, preserving proportions. Extract a poster from each compressed video, choosing a frame where the speaker is visible.

```sh
ffmpeg -i "mama 23.jpg" -vf "scale='min(1600,iw)':-1" -frames:v 1 -q:v 3 "images/mama-01.jpg"
ffmpeg -ss 00:00:01 -i "videos/greeting-1.mp4" -vf "scale='min(640,iw)':-1" -frames:v 1 -q:v 4 "videos/greeting-1.jpg"
```

## Deploy on GitHub Pages

**GitHub Pages is publicly reachable for this setup.** Anyone with the address can open the page and download its media. The `noindex, nofollow` tag asks search engines to skip the page. It does not protect access. Use an unguessable repository name that omits family names and share the link only with Mama. If the media must stay private, use hosting with sign-in before uploading.

1. Extract the ZIP. Open the folder that contains `index.html` and add any remaining media.
2. On GitHub, create a repository with an unguessable name. A public repository works with GitHub Free. Initialize it with a README to create the `main` branch.
3. From the repository’s **Code** tab, choose **Add file → Upload files**. Upload the extracted **contents**, keeping the `images`, `videos`, and `audio` folders and placing `index.html` at the repository root. Use the completed README to replace the starter README. Commit to `main`.
4. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main**, choose **/(root)**, and click **Save**.
5. When the deployment finishes, open the link shown under **Settings → Pages**. It usually looks like `https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`. Test it on a phone, including the seal, candles, photo gallery and two videos.

GitHub rejects regular Git files larger than **100 MiB** and limits browser uploads to **25 MiB** per file. The 25 MB video target above fits the browser upload cap. [GitHub file limits](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) · [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
