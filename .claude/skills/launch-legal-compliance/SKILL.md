---
name: launch-legal-compliance
description: Legal and trust checklist for shipping AnnSetu (website and Android app) without legal exposure - privacy policy, terms, cookies and storage, consent, data minimisation, third-party SDKs, dark patterns, fees, fake reviews, unsupported claims, accessibility, business details, age limit, unsubscribe, image licences and data deletion. Use before any public launch or release, when adding a form, tracker, SDK, payment, email, image or marketing claim, or when asked "can we get sued", "is this compliant" or "legal check".
---

# Launch legal compliance (AnnSetu)

Source: a "20 things to have Claude do so your app doesn't get sued" checklist, adapted to an Indian
food-redistribution platform. Laws that matter here: Digital Personal Data Protection Act 2023 (DPDP),
IT Act 2000, Consumer Protection Act 2019, FSSAI food-safety rules, and WCAG 2.1 AA for accessibility.
This is engineering hygiene, not legal advice: tell the owner to have a lawyer review legal text before launch.

## The 20 checks and how to do each one here

| # | Check | How to verify / fix in AnnSetu |
|---|---|---|
| 1 | Privacy policy | `privacy.html`. It must list every data type actually collected, every processor, AI use and user rights. Update it in the same change whenever a field, SDK or provider is added. |
| 2 | Terms of service | `terms.html`: 18+ and authority, AnnSetu is a coordinator (doesn't handle food), donor and receiver food-safety duties, conduct, suspension, liability, Indian law. |
| 3 | Refund policy | AnnSetu takes no payments, so the Terms say "free, nothing to refund". If paid plans are ever added, write a real refund policy **before** taking money. |
| 4 | Cookie policy | `privacy.html#storage`. Lists every localStorage/sessionStorage key. Grep `localStorage\|sessionStorage\|document.cookie` and keep the list exact. |
| 5 | Cookie consent banner | Only essential storage is used, so `StorageNotice` (src/ui.jsx) informs, it doesn't ask. **Adding analytics, ads or a tracking pixel requires a real opt-in banner that blocks the script until consent.** Never pre-tick or nag. |
| 6 | Form consents | Sign-up: unticked, required checkbox for 18+ plus Terms/Privacy, with links. OAuth buttons carry the same notice. Contact form shows a purpose notice. NGOs confirm they have a representative's permission. Every new form that collects personal data needs a purpose notice. |
| 7 | Collect only needed data | Each field must have a purpose stated in the privacy policy. No DOB, Aadhaar, gender or other "nice to have" data. Representative location only during an active pickup. |
| 8 | Audit third-party SDKs | List of record: privacy.html §6 (Supabase, Vercel, Gemini, FCM, Google Fonts, jsDelivr, OSM/Nominatim/OSRM). Grep `https://` in src/, backend/ and *.html for new hosts. Pin CDN versions and add `integrity` (SRI) hashes, or bundle the library instead (follow-up: supabase-js still loads from jsDelivr without SRI). |
| 9 | Remove dark patterns | No pre-ticked boxes, no confirm-shaming, no hidden cancel or delete, no fake urgency or scarcity. Destructive actions get a plain confirm dialog with an equal "keep" option. |
| 10 | No hidden fees | Terms state it's free. Any future price is shown before commitment. |
| 11 | No fake reviews | Testimonials come only from admin-entered real quotes (`testimonials` table, draft until published). Never seed or generate testimonials, ratings or partner logos. |
| 12 | No unsupported claims | Impact numbers come only from OTP-confirmed pickups. No "100% safe", "#1", "guaranteed" or invented statistics. Any external fact needs a cited source. AnnSetu collects, it doesn't "deliver". |
| 13 | Alt text | Informative images get meaningful `alt`; decorative ones get `alt=""` or `aria-hidden`. Checked by `npm run audit`. |
| 14 | Colour contrast | WCAG AA: 4.5:1 for text, 3:1 for large text and UI. Watch dimmed or opacity text. Run `npm run audit` in both themes. |
| 15 | Keyboard navigation | Skip link first, visible focus, dialogs trap focus and close on Esc, every action reachable by Tab. |
| 16 | Business details | Shown in `privacy.html` §1 and §14 (grievance officer), `terms.html` §14 and the footers: AnnSetu Foundation (team name, not yet registered), led by Tanishk Choudhary, Rewari, Haryana, annsetu.team@gmail.com. When the Section 8 company is registered, replace "not yet a registered entity" with the legal name, CIN and registered address everywhere. |
| 17 | Age consent for kids | 18+ only, stated in Terms and confirmed at sign-up. If minors are ever allowed, DPDP requires verifiable parental consent; don't do it casually. |
| 18 | Unsubscribe link | Applies to marketing email or SMS. AnnSetu sends none today (only Supabase auth emails and in-app/push notifications). Any newsletter or bulk email must have a one-click unsubscribe and honour it. Push can be turned off only in Android's own notification settings; an in-app on/off setting is a follow-up. |
| 19 | License stock images | Every image needs a known source and licence in `CREDITS.md`. The hero hands (`assets/landing/hand-*.webp`) were generated by the owner with ChatGPT (resolved; keep the original exports). New images: original work, AI-generated by the team, or properly licensed photos (Unsplash/Pexels licence, credited). Never lift images from templates, galleries or reference art. |
| 20 | Data deletion option | Profile → "Request account deletion" (`DeleteAccount` in src/shared.jsx, also on the representative History tab) sends a request to the admin Inbox. The admin deletes the auth user with the service key and confirms by email. Described in `privacy.html#deletion`. |

## Workflow
1. Run `npm run build && npm test && npm run audit` on the website branch. All must pass.
2. Grep for new data collection, storage keys, outbound hosts and claims (commands in the table above).
3. Update `privacy.html` / `terms.html` in the same commit as any change they describe, and bump "Last updated".
4. Report open owner to-dos plainly (business details, image rights, lawyer review). Don't paper over them.

## Things never to do
- Invent the operator's legal name, address, registration numbers, officers or response deadlines.
- Claim compliance or certification ("GDPR compliant", "FSSAI approved") that hasn't been verified.
- Add trackers before a consent mechanism exists.
