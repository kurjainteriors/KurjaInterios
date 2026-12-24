# Kurja Interior Space website

Astro site for [kurjainteriors.in](https://www.kurjainteriors.in), built to run on Cloudflare's free plan. Every page is a plain file. One small function (`src/worker/index.ts`) emails booking requests to the studio.

## Run it

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev       # edit with live reload. Forms really send from here once `.env` is filled in
npm run preview   # the built site on Cloudflare's local runtime, with the real headers and booking function
npm test          # tests for the booking function and the page layouts
```

## Put it online

```sh
npx wrangler login
npm run deploy    # tests, builds, uploads the site and the email keys
```

This gives a `kurja-website.<account>.workers.dev` address to review. Search engines are told to ignore it.

To deploy on every push instead: put this folder in a GitHub repository, then in Cloudflare choose Workers & Pages > Create > import the repository, with build command `npm run build` and deploy command `npx wrangler deploy`.

### Connect the domain

1. Add `kurjainteriors.in` to Cloudflare. Before changing nameservers, check that every existing DNS record was copied across.
2. Uncomment `routes` in `wrangler.jsonc` and deploy.
3. Add a redirect rule from `kurjainteriors.in` to `https://www.kurjainteriors.in`, and turn on "Always Use HTTPS".
4. Follow "Get found" below.

`/portfolio`, `/about` and `/contact` keep their old addresses. Project pages have new ones, and `public/_redirects` sends the old ones there.

### Turn on email

Both forms (Book a free consultation, and the cost estimator) are emailed to the studio through [EmailJS](https://www.emailjs.com). Until it is set up, visitors are asked to send their details on WhatsApp, already filled in. They are never thanked for a request that did not arrive.

1. **Email Services** > Add New Service > Gmail, connected to the studio's account. Copy the **Service ID**.
2. **Email Templates**: the design, subject and receiving address are all set there. Copy the **Template ID** from its settings. The site sends the fields below, so the template must use the same names, such as `{{phone}}`.
3. **Account** > General: copy the **Public Key** and the **Private Key**.
4. **Account** > Security: allow API requests from non-browser applications, and require the private key.
5. Put the four values in `.env` (copy `.env.example` if it is missing). The forms now send from `npm run dev` and `npm run preview`. Git ignores this file, so never put the values anywhere else.
6. `npm run deploy` also sends the four values to Cloudflare, where they are kept as secrets. After changing one, deploy again.
7. Send a test booking and a test estimate, and check spam the first time.

| Field | Consultation | Estimate | Example |
| --- | --- | --- | --- |
| `enquiry_type` | yes | yes | Free consultation, or Cost estimate |
| `phone` | yes | yes | +91 98450 12345 |
| `phone_digits` | yes | yes | 919845012345, for the call and WhatsApp buttons |
| `time` | yes | yes | 24 Dec 2026, 12:05 pm |
| `name`, `best_time` | yes | | Asha Rao, Evening |
| `project`, `details`, `stage`, `area`, `about` | if answered | | My whole home, 3 BHK, I have the keys, Whitefield, The Quiet House |
| `home`, `city`, `finish`, `estimate` | | yes | 3 BHK, Bengaluru, Premium, ₹13–20 lakh |

The names are set in `src/worker/index.ts`.

If an email does not arrive, the reason is in the terminal (or on Cloudflare, under the Worker's logs). The free plan covers 200 emails a month. After that, EmailJS stops sending and the forms go back to WhatsApp.

## Get found on Google, Bing and AI assistants

Already built in, and kept up to date by each build: the sitemap (`/sitemap-index.xml`, also at `/sitemap.xml`), `robots.txt`, a guide for AI assistants (`/llms.txt`), and a title, description and picture for every shared link.

**Google Search Console** (can be done today, as the domain is already in use)

1. Sign in at https://search.google.com/search-console with the studio's own Google account.
2. Add a property, choose **Domain**, enter `kurjainteriors.in`, and add the TXT record it gives you where the domain's DNS is managed. This covers the old site and the new one. When the DNS moves to Cloudflare, copy that record across.
3. No access to the DNS? Choose **URL prefix** instead, pick "HTML tag", and paste only the code into `verify.google` in `src/data/site.ts`. This works once the new site is live.
4. After launch: Sitemaps > submit `https://www.kurjainteriors.in/sitemap-index.xml`. Then paste the homepage address into the search bar at the top and choose "Request indexing".

**Bing Webmaster Tools**: at https://www.bing.com/webmasters choose "Import from Google Search Console", which brings the site across already verified. Otherwise paste its code into `verify.bing`. Submit the same sitemap after launch.

**On Cloudflare**, check that the setting that blocks AI bots is off for this domain, or AI assistants cannot read the site.

**Structured data** (who Kurja is, its services, each project) is in `src/data/schema.ts` and comes from the same content as the pages. List only what visitors can also see on the site, and never add ratings or reviews there: Google does not allow a business to mark up its own.

**Shared link pictures** are `public/og*.jpg`, 1200 by 630. Each project uses its cover photo. WhatsApp and LinkedIn remember old previews for a while. LinkedIn's Post Inspector refreshes one.

## Change the content

| What | Where |
| --- | --- |
| Projects and photos | `src/content/projects/` |
| Phone, email, address, social links | `src/data/site.ts` |
| Homepage, services and about copy | `src/data/content.ts` |
| Enquiry questions and answers | `src/data/enquiry.ts`. The wording in the contact page letter is in `src/scripts/letter.ts`, the icons in `src/components/EnquiryIcon.astro` |
| The five service pages, their questions and answers | `src/data/service-pages.ts`. The interactive parts are in `src/components/service/` |
| Cost estimator prices, cities and finishes | `src/data/estimate.ts` |
| Menu pages and icons | `nav` in `src/data/site.ts`, `src/components/NavIcon.astro` |
| Footer street drawings | `src/assets/street/` |
| Colours and type | top of `src/styles/base.css` |

**Add a project:** copy a folder in `src/content/projects/`, replace the photos and edit `index.yaml`. The first photo is the cover. The folder name becomes the page address. Counts, filters, sitemap and photo sizes update themselves, and the build stops with a clear message if something is missing. Photos about 2000 px wide work best. The portfolio arranges itself for any number of projects.

**Project facts are placeholders for now.** Area, location, home type and year in every `index.yaml` were made up for the design. You see them with `npm run dev` and `npm run preview`, but `npm run build` and `npm run deploy` leave them out. For each project, put in the real details, check the client is happy to have them shown, and change `confirmed: false` to `confirmed: true`. Always go live with `npm run deploy`, which makes a fresh build. Don't run `wrangler deploy` straight after a preview.

**Estimator prices are placeholders too.** The ranges in `src/data/estimate.ts` follow published 2026 prices for Bengaluru, not Kurja's own. Like the project facts, the estimator shows in `npm run dev` and `npm run preview`, and stays out of `npm run deploy` until you put in the studio's ranges and change `confirmed` to `true`.

**Some answers on the service pages are waiting for Kurja.** Any question marked `confirm: true` in `src/data/service-pages.ts` (mostly timelines) shows in `npm run dev` and `npm run preview`, and stays out of `npm run deploy` until you check the answer and remove the mark.

**Speed.** Every page type scored 100 in Lighthouse on phone and desktop when this was written. To keep it there: fonts are in `src/styles/fonts.css` (Geist has only weights 400 and 500), the main photos have lighter phone versions listed in `src/data/phone-photos.ts` (update the file name there if you change one of those photos), and the styles for the footer, booking form and homepage calculator load just before those parts.

**Material samples:** the four small samples are cut from the project's photos when the site is built. In `samples:`, `x` and `y` are the centre of the sample and `width` its size, all in % of the photo. Leave `samples` out and the project simply shows none.

**Portfolio windows:** the order, and the one that starts open, are in `windows` in `src/data/content.ts`. New projects join at the end, up to 16.

**Homepage:** set `homepage` in `src/data/site.ts` to `'classic'` (default) or `'motion'` (the scroll-led version).

**Services page:** the words, photos and rooms on the floor plan are in `src/data/content.ts` (`homes`, `workplaces`, `kitchens`, `turnkey`, `planRooms`). The plan drawings are in `src/assets/services/`, and the position of each room on them is in `src/styles/plan.css`. Change the two together.

## Later: let the studio upload projects

Each project is one folder with one text file, which is the shape Git-based editors such as Sveltia CMS or Decap CMS work with. Adding one gives the studio a private upload page, needs no database, and each save rebuilds the site. The pages themselves do not change. That editor will need its own, looser security header for its own address only.

## Security

- Strict Content-Security-Policy with no inline scripts or styles and no third-party requests, plus HSTS, no framing, no MIME sniffing. See `public/_headers`. If you ever add analytics or a map embed, allow its address there.
- The booking function accepts same-site JSON only, up to 4 KB, five a minute per visitor. It validates every field, strips line breaks, ignores bots, and never logs or stores personal details. EmailJS is called from this function, not from the browser, so its keys are never public.
- No cookies, no tracking, no secrets in this repository (`.env` is ignored by Git).
- Run `npm audit` and update packages every month or two.

HSTS tells browsers to use HTTPS for this address for a year, so keep the site on HTTPS once it is live.
