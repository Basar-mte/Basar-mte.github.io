# Basar-mte.github.io

Research portfolio of Md. Abul Basar Roky.

## Files

| File | What it is | Do you edit it? |
|---|---|---|
| `content.js` | **All the text on the site**: news, papers, projects, videos, experience, certifications, awards, skills | **Yes, this is the only file you normally edit** |
| `img/portrait.webp` | Your portrait in front of the name, background removed | Replace with another transparent PNG or WebP |
| `img/avatar.jpg` | Small photo for the browser tab and link previews | Optional |
| `img/projects/` | Real images shown under each project | Add files, then list them in `content.js` |
| `img/certificates/` | Certificate photos or scans | Upload with the file names given in `content.js` |
| `img/logos/` | Organisation logos beside Experience and Education | Replace a file, keeping its name |
| `img/activities/` | Sports and club photos | Add files, then list them under `activityPhotos` |
| `icons.js` | Tool icons for Skills (Simple Icons, CC0) | No |
| `cv/` | Your CV as a PDF plus one picture per page | Replace them when the CV changes (see below) |
| `models/capleg.js` | The CapLeg CAD parts, converted for the web | No |
| `scenes3d.js`, `lib/` | The 3D scenes and the three.js library (MIT licence) | No |
| `fonts/` | Archivo (free, SIL Open Font License) | No |
| `index.html` | Page layout and section order | Rarely |
| `style.css` | Colours and layout | Rarely |
| `app.js` | Builds the page from `content.js`, runs the animations and the simulation | No |

## Put it online (first time)

1. On GitHub, create a new **public** repository named exactly `Basar-mte.github.io`.
2. Upload all the files, keeping the `img` folder (Add file > Upload files, drag the whole folder in, then Commit).
3. Settings > Pages > "Deploy from a branch" > branch **main**, folder **/ (root)** > Save.
4. In a minute or two the site is live at **https://basar-mte.github.io/**

## Update it any time

1. On GitHub, open `content.js` and click the pencil icon (Edit).
2. Find the section you want (each one starts with a big comment like `/* ---------------- CERTIFICATIONS ---------------- */`).
3. Copy one existing `{ ... },` block, paste it, change the text.
4. Click **Commit changes**. The site updates in about a minute.

Counts, filter buttons and the "at a glance" numbers update by themselves.

### Examples

Add a certification (put newest first):

```js
{ name: "ROS 2 Basics", issuer: "The Construct", date: "Jan 2027", category: "Robotics and UAVs", link: "https://..." },
```

A new `category` name automatically creates a new filter button.

Change a paper's status when it is accepted:

```js
{ status: "Accepted", ... }   // was "Under review"
```

Status must be one of `"Published"`, `"Accepted"`, `"Under review"`, `"Submitted"`, `"In preparation"`.

Add a news item (at the top of the `news` list):

```js
{ date: "Feb 2027", text: "Paper accepted at IEEE T-ASE.", link: "https://..." },
```

Add a video: copy the code after `v=` in the YouTube link:

```js
{ title: "CapLeg simulation", text: "MuJoCo treadmill test.", youtube: "abc123XYZ" },
```

Add a certificate photo: each certificate in `content.js` already has an
`image:` file name, for example `img/certificates/solidworks-cswa.jpg`.
Upload a JPG with exactly that name into `img/certificates/` and it appears
on the card; click it to view it full size.

Update the CV: replace `cv/Md_Abul_Basar_Roky_CV.pdf`, then save each page as a JPG
over `cv/cv-page-1.jpg` and `cv/cv-page-2.jpg`. For more pages, add the new file names to
`cv: { pages: [...] }` in `content.js`. The date shown beside it is the `note` there.

Skills: each skill has a `used:` list. Write the start of a project title, `cert:` plus a
certificate name, or `exp:` plus a job title, and the Skills section links them by itself.

Current work: a project with `current: true` shows in the **Current work** section.
Delete that line when the study is finished and the card moves to Projects.

Add a project with a photo instead of an animation: upload the photo to `img/`, then use `image: "img/myproject.jpg"` and leave out `widget`.

### If the page goes blank after an edit

Something in `content.js` has a typo, usually a missing comma between `}` and `{`, or a missing closing quote `"`. Open the file on GitHub, look at the lines you just changed, fix it and commit again. Opening `index.html` on your computer with the browser's developer console (F12) shows the line with the problem.
