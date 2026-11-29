# PostWise — Project Development Plan

**Project:** PostWise — AI-Powered Postal Address Intelligence & Verification for India  
**Platform:** Android mobile application  
**Repository:** https://github.com/aryan118335/postwise  
**Prototype target:** A working end-to-end college major project prototype

---

## 1. Project objective

PostWise helps users identify and verify likely Indian postal destinations from incomplete, ambiguous, or incorrect address information.

The mobile application will allow users to:

1. Enter an address manually or search directly by PIN code.
2. Select or upload a parcel-label image for OCR text extraction.
3. Review and correct the extracted address details.
4. Find matching PIN codes and post offices from actual postal records.
5. Understand why a post office was suggested.
6. Review previous searches.

### Important data-integrity rule

**PIN codes and post office details must come from the imported postal dataset.** OCR is used to extract text. The matching engine searches and ranks real database records. An LLM must not invent PIN codes or act as the source of postal truth.

A database match is evidence that a record matches the supplied address details; it does not guarantee that a complete street address is officially deliverable.

---

## 2. Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Mobile application | React Native | Android user interface |
| Mobile framework | Expo | Development and Expo Go testing |
| Mobile language | TypeScript | Type-safe application code |
| Backend | Node.js + Express.js | REST APIs and address-processing logic |
| Database | PostgreSQL | Store postal records and search history |
| ORM | Prisma | Access PostgreSQL from backend code |
| OCR | Expo-compatible image selection plus an OCR engine | Extract text from parcel-label images |

Prefer Expo Go-compatible libraries. Avoid custom native modules and development builds unless a required feature cannot reasonably be implemented another way.

---

## 3. High-level architecture

```text
Android phone
  |
  v
React Native + Expo mobile app
  |
  | HTTPS/HTTP API requests
  v
Node.js + Express backend
  |
  +--> Address normalization and field extraction
  |
  +--> OCR processing for uploaded images
  |
  +--> Postal matching and ranking engine
  |
  v
Prisma ORM
  |
  v
PostgreSQL
  +--> Indian post office records
  +--> Search history
```

### Main request flow

1. A user types an address or selects a parcel-label image.
2. The mobile app sends the text or image to the backend.
3. OCR extracts text from an image, when applicable.
4. Address-processing logic identifies possible locality, sub-district, district, state, and PIN-code fields.
5. The matching engine searches the postal database.
6. Matching records are ranked using the available address fields and postal-record information.
7. The backend returns candidate post offices, PIN codes, delivery status, and matching explanations.
8. The mobile app displays the results and allows the user to correct or refine the input.

---

# 4. Development roadmap and micro-milestones

Work through the milestones in order. Complete and verify a milestone before moving to the next one. Some tasks may be combined into a single Git commit when they form one meaningful, tested change.

## Phase 0 — Verify the existing project setup

**Goal:** Confirm that the existing Git repository and Expo application are healthy. Do not recreate Git, the GitHub repository, or the Expo project.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 0.1 | Confirm project directory | Navigate to the existing `postwise` folder. | `pwd` shows `~/Elite-Projects/postwise`. |
| 0.2 | Check Git working tree | Identify modified, staged, and untracked files. | Review `git status`. |
| 0.3 | Review recent commits | Understand what has already been committed. | Review `git log --oneline -5`. |
| 0.4 | Review `.gitignore` | Ensure generated folders such as `node_modules` and `.expo` are ignored. | Confirm Git does not list them as untracked files. |
| 0.5 | Review project configuration | Understand `package.json`, `app.json`, and `tsconfig.json`. | Confirm scripts, Expo configuration, and TypeScript settings. |
| 0.6 | Start Expo | Start the existing mobile project. | `npx expo start` starts without a blocking error. |
| 0.7 | Connect Android phone | Open the project in Expo Go. | Scan the QR code and connect to the development server. |
| 0.8 | Verify starter screen | Confirm the starter app renders on the phone. | App loads and can be refreshed. |
| 0.9 | Review documentation and helper files | Review `README.md`, `AGENTS.md`, `CLAUDE.md`, `.claude`, and `.vscode`; decide what belongs in the public repository. | Documentation and configuration decisions are made. |
| 0.10 | Create project plan and save setup | Add this roadmap under `docs/PROJECT_PLAN.md` in the repository and commit verified setup/documentation. | Git history contains accurate, meaningful commits. |

**Phase output:** The existing Expo starter app runs on Android through Expo Go, project configuration is understood, and the repository is documented.

### Initial terminal commands

Run these in the Mac Terminal:

```bash
cd ~/Elite-Projects/postwise
pwd
git status
git log --oneline -5
```

After reviewing the output, start Expo from the same directory:

```bash
npx expo start
```

Do not stage or commit files until the actual Git status has been reviewed.

---

## Phase 1 — Build the mobile user interface

**Goal:** Build and test the mobile screens with temporary sample data before connecting the backend.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 1.1 | Inspect the existing Expo Router setup | Understand how the current project defines routes and screens. | Identify the existing `app` or `src/app` structure. |
| 1.2 | Plan the source folders | Separate routes, reusable components, services, constants, and types. | Folder structure is documented and agreed. |
| 1.3 | Define the visual theme | Choose colors, typography, spacing, and common design rules. | Consistent styles are used across screens. |
| 1.4 | Build the Home screen | Create the main PostWise landing screen. | Home screen renders on Android. |
| 1.5 | Add manual address input | Let users enter a multi-line postal address. | Text can be entered and edited. |
| 1.6 | Add direct PIN-code input | Let users search using a six-digit PIN code. | Input accepts and validates six digits. |
| 1.7 | Add the Search action | Trigger a search using the user's input. | Empty and valid inputs are handled. |
| 1.8 | Build the Results screen | Display candidate post offices using temporary sample data. | Result cards render correctly. |
| 1.9 | Build the Scan screen | Create the image selection/scanning interface. | Screen opens and explains the scan flow. |
| 1.10 | Build the History screen | Create the previous-search interface. | Screen renders an empty state and sample items. |
| 1.11 | Add navigation | Connect Home, Results, Scan, and History. | User can navigate between screens. |

**Phase output:** A navigable mobile interface. Search results are still sample data at this stage and must be clearly treated as mock data.

### Suggested UI areas

- Home: address input, PIN-code input, search button, scan entry point.
- Results: candidate post office, PIN code, locality, district, state, delivery status, and match explanation.
- Scan: choose image, preview image, extract text, review/correct text.
- History: previous searches and their results.

Adapt file paths to the Expo Router structure already present in the repository. Do not create a second routing system.

---

## Phase 2 — Create the backend

**Goal:** Build a separate Express server that the mobile app can call.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 2.1 | Understand REST APIs | Learn request methods, routes, status codes, and JSON responses. | Explain a basic request/response cycle. |
| 2.2 | Create backend folder | Keep server code separate from the Expo app. | A dedicated backend folder exists. |
| 2.3 | Initialize Node.js backend | Create a backend `package.json`. | Backend package configuration exists. |
| 2.4 | Install Express | Add the web framework for API routes. | Express is listed as a backend dependency. |
| 2.5 | Create server entry point | Configure and start the HTTP server. | Server starts without an error. |
| 2.6 | Create health-check route | Add `GET /api/health`. | Route returns a success JSON response. |
| 2.7 | Configure environment variables | Keep ports and credentials outside source code. | `.env` is ignored by Git and `.env.example` documents required keys. |
| 2.8 | Add error handling | Return predictable errors for failed requests. | Invalid requests return useful HTTP status codes and JSON. |

**Phase output:** A running backend with a tested health-check API.

Example health-check response:

```json
{
  "success": true,
  "message": "PostWise API is running"
}
```

---

## Phase 3 — Set up PostgreSQL and import postal records

**Goal:** Create a reliable source of postal truth for the matching engine.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 3.1 | Review relational database basics | Understand tables, rows, columns, primary keys, and relationships. | Explain how a post office record is represented. |
| 3.2 | Install or configure PostgreSQL | Set up the local database service. | Can connect to PostgreSQL locally. |
| 3.3 | Create the PostWise database | Create a dedicated database for the project. | Database exists and accepts connections. |
| 3.4 | Understand Prisma ORM | Learn how Prisma maps application models to database tables. | Explain Prisma schema and migrations. |
| 3.5 | Initialize Prisma | Configure Prisma in the backend. | Prisma can connect to PostgreSQL. |
| 3.6 | Design the postal schema | Define the fields needed for each post office record. | Schema is reviewed before migration. |
| 3.7 | Identify a reliable postal dataset | Find a source containing Indian post office and PIN-code records. | Dataset source, licence/terms, date, and fields are documented. |
| 3.8 | Inspect and clean the dataset | Review column names, data types, duplicates, and missing values. | Import format is consistent and documented. |
| 3.9 | Create an import script | Load the dataset into PostgreSQL repeatably. | Import script completes without unexplained failures. |
| 3.10 | Validate imported records | Check record counts, PIN-code formats, and duplicates. | Validation report is produced. |
| 3.11 | Add database indexes | Speed up common searches. | Indexes exist for suitable fields such as PIN code and normalized office/locality names. |

### Suggested initial `PostOffice` fields

| Field | Purpose |
|---|---|
| `id` | Unique database record ID |
| `officeName` | Post office name |
| `pincode` | Six-digit PIN code |
| `state` | State name |
| `district` | District name |
| `division` | Postal division, when available |
| `region` | Postal region, when available |
| `block` | Sub-district/block, when available |
| `officeType` | Head Office, Sub Office, or Branch Office, when available |
| `deliveryStatus` | Delivery or non-delivery status, when available |

The final schema must be based on the actual dataset. Do not assume every source provides every field.

**Data-model note:** Multiple post office records can share one PIN code. Model the relationship accordingly; do not force a one-PIN-to-one-office assumption.

**Phase output:** PostgreSQL contains imported, validated postal records that can be queried by the backend.

---

## Phase 4 — Build the postal search and matching engine

**Goal:** Search actual records and rank candidates based on supplied address details.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 4.1 | Create PIN-code search API | Find records associated with a six-digit PIN code. | Known PIN codes return matching database records. |
| 4.2 | Create post-office/locality search API | Search by office name or locality. | Search returns records from PostgreSQL. |
| 4.3 | Normalize address text | Standardize case, whitespace, and punctuation for comparison. | Equivalent text formats normalize consistently. |
| 4.4 | Extract PIN codes from text | Detect six-digit PIN-code candidates in an address string. | Valid-format candidates are identified; existence is checked in the database. |
| 4.5 | Match locality | Compare address locality with postal-record names and available aliases. | Matching and non-matching examples are tested. |
| 4.6 | Compare district and state | Use larger administrative areas to improve candidate selection. | Conflicting candidates are downgraded or flagged. |
| 4.7 | Implement candidate ranking | Score candidates using transparent, explainable matching rules. | Ranking tests produce expected ordering. |
| 4.8 | Include delivery status | Show whether each record is marked delivery or non-delivery in the source. | Status is displayed accurately when available. |
| 4.9 | Explain each match | Show which address fields matched or conflicted. | A user can understand why a candidate appeared. |
| 4.10 | Test ambiguous addresses | Return multiple candidates or request more information when needed. | System does not pretend uncertain matches are certain. |

### Matching principles

- Use the postal database as the source of truth for PIN codes and post office records.
- A PIN-code-shaped number is not valid merely because it contains six digits; verify it against the database.
- Use locality, sub-district, district, and state as evidence where those fields exist.
- Rank candidates with transparent rules and explain the matched fields.
- Return multiple candidates when evidence is insufficient to choose one safely.
- Do not invent a postal record when no database match exists.

**Phase output:** Tested APIs and a matching engine that searches and ranks real postal records.

---

## Phase 5 — Connect the mobile application to the backend

**Goal:** Replace sample results with live search results from PostgreSQL.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 5.1 | Understand mobile API calls | Learn how the app sends HTTP requests and reads JSON responses. | Explain the request flow. |
| 5.2 | Create a reusable API client | Centralize the backend base URL and request handling. | Screens do not duplicate API configuration. |
| 5.3 | Configure local network access | Let the Android phone reach the backend running on the Mac. | Phone can access the Mac's LAN address and backend port. |
| 5.4 | Connect PIN-code search | Submit the PIN code and display the returned records. | Real PIN search works on the phone. |
| 5.5 | Connect address search | Submit address text to the matching API. | Real address search works on the phone. |
| 5.6 | Replace mock results | Render API data instead of hard-coded sample records. | Results originate from the database. |
| 5.7 | Add loading states | Show that a request is in progress. | Loading indicator appears and clears correctly. |
| 5.8 | Add empty and error states | Explain no matches, network errors, and invalid input. | Each case has a useful UI message. |
| 5.9 | Display match explanations | Show candidate details and the reasons for ranking. | User can inspect why each candidate was returned. |

**Important networking note:** On a physical Android phone, `localhost` refers to the phone itself, not the Mac. Use the Mac's local network IP address for development, keep both devices on the same network, and configure the backend to listen on an appropriate network interface. Do not expose database credentials in the mobile app.

**Phase output:** A user can search from Android and see live results returned by the PostWise backend and PostgreSQL database.

---

## Phase 6 — Add OCR and address extraction

**Goal:** Let users select a parcel-label image, extract its text, correct it, and search postal records.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 6.1 | Understand OCR | Learn how OCR converts image pixels into text. | Explain the role and limitations of OCR. |
| 6.2 | Add image selection | Let users choose a parcel-label image using an Expo-compatible library. | Image selection works in Expo Go. |
| 6.3 | Upload image to backend | Send the selected image to the server. | Backend receives the image securely and validates its type and size. |
| 6.4 | Integrate OCR engine | Extract text from the uploaded image. | OCR returns readable text for a test image. |
| 6.5 | Display extracted text | Let the user inspect OCR output. | Extracted text is visible and editable. |
| 6.6 | Parse address fields | Identify possible name, locality, sub-district, district, state, and PIN code. | Parsed fields can be reviewed. |
| 6.7 | Add manual correction | Let users fix OCR mistakes before searching. | Edited fields are used for the search. |
| 6.8 | Send details to matching engine | Search postal records using corrected fields. | OCR flow calls the existing matching API. |
| 6.9 | Display candidates | Show ranked postal records and explanations. | OCR-to-results flow works end to end. |

**Expo compatibility approach:** Prefer Expo-compatible image selection and backend-side OCR. Check library compatibility with the installed Expo SDK before installation. Avoid requiring a custom native module or development build unless necessary.

**Phase output:** A user can select a parcel-label image, review the extracted address, correct it, and search the postal database.

---

## Phase 7 — Search history, testing, and demonstration

**Goal:** Complete the core prototype, test failure cases, and prepare a reliable college demonstration.

| ID | Task | What it does | Completion check |
|---|---|---|---|
| 7.1 | Design search history schema | Decide which search details and timestamps to store. | History model is documented. |
| 7.2 | Save searches in the backend | Store searches and relevant results or references. | Successful searches are saved. |
| 7.3 | Create history API | Return previous searches. | API returns the expected records. |
| 7.4 | Connect history screen | Display previous searches in the mobile app. | History loads and empty state works. |
| 7.5 | Test valid PIN codes | Confirm known PIN codes return source records. | Test cases pass. |
| 7.6 | Test invalid PIN codes | Ensure unknown PIN codes do not produce invented results. | No false postal record is returned. |
| 7.7 | Test incomplete addresses | Check how missing address fields are handled. | System asks for more detail or shows uncertainty. |
| 7.8 | Test ambiguous addresses | Confirm multiple candidates are ranked and explained. | Ranking is understandable and reproducible. |
| 7.9 | Test OCR images | Test clear, blurred, rotated, and incomplete labels. | OCR limitations and error handling are documented. |
| 7.10 | Fix defects and prepare demo | Polish the UI and rehearse the complete workflow. | End-to-end demonstration works on Android. |

**Phase output:** A tested college-project prototype with mobile search, postal-record matching, OCR-assisted input, and search history.

---

# 5. Priority plan for a two-day prototype

A two-day target is ambitious. Prioritize a narrow, demonstrable end-to-end workflow rather than trying to finish every enhancement. If time is limited, complete the core manual-search flow first and present OCR as an additional feature only if it is genuinely working.

## Day 1 — Running app, UI, backend, and data

1. Complete Phase 0: verify Expo and Git setup.
2. Build the essential Home and Results screens from Phase 1.
3. Complete the basic Express server and health route from Phase 2.
4. Configure PostgreSQL and Prisma from Phase 3.
5. Find, inspect, and import a suitable postal dataset.
6. Implement a basic PIN-code lookup using actual database records.

## Day 2 — Matching, integration, and demonstration

1. Implement the first version of address normalization and candidate matching.
2. Connect the mobile search form to the backend.
3. Test live searches on the Android phone.
4. Add basic validation, loading, empty, and error states.
5. Implement OCR only if the core manual-search flow is stable.
6. Add basic search history if time permits.
7. Test the demonstration workflow and document known limitations.

### Minimum successful demonstration

- Open PostWise on an Android phone.
- Enter a known PIN code or address.
- Send the query to the Express backend.
- Search imported postal records in PostgreSQL.
- Display matching post offices and relevant location details.
- Explain why the result matched and show when more information is needed.

---

# 6. Suggested Git commit strategy

First inspect the actual Git history and working tree. These are suggested commit messages, not claims that the commits already exist.

| Milestone | Suggested commit message |
|---|---|
| Verified Expo setup | `chore: verify Expo project setup` |
| Project documentation | `docs: add PostWise project development plan` |
| Initial mobile interface | `feat: build initial PostWise mobile interface` |
| Express backend | `feat: initialize Express backend` |
| Database configuration | `feat: configure PostgreSQL with Prisma` |
| Postal dataset import | `feat: import Indian postal records` |
| Postal matching | `feat: implement postal address matching` |
| Mobile API integration | `feat: connect mobile app with postal APIs` |
| OCR | `feat: implement postal address OCR` |
| Search history | `feat: add search history functionality` |
| Automated tests | `test: add postal search and validation tests` |

Before every commit:

```bash
git status
git diff --stat
git diff
```

After staging the intended files, inspect the staged changes:

```bash
git diff --cached
```

Then commit and push only after the changes have been reviewed and tested:

```bash
git commit -m "<type>: <clear description>"
git push origin main
```

Never commit `node_modules`, `.expo`, secrets, private keys, local database files, or `.env` files.

---

# 7. Working method for every micro-milestone

For each micro-milestone, follow this sequence:

1. **Concept:** Explain what the technology or feature does and why PostWise needs it.
2. **Location:** Identify the exact folder and file to create or edit.
3. **Implementation:** Provide the terminal commands and a focused code change.
4. **Code walkthrough:** Explain the important functions, variables, API calls, and data flow.
5. **Verification:** Run the app, API request, database query, or test needed to prove it works.
6. **Git:** Commit a meaningful, verified group of changes when appropriate.
7. **Next step:** Move forward only after reviewing the result or troubleshooting errors.

Do not assume a task is complete because commands were previously suggested. Verify the actual output each time.

---

# 8. Current starting point

**Start with Micro-milestone 0.1.** Do not create a new repository or Expo project.

Open Terminal on the Mac and run:

```bash
cd ~/Elite-Projects/postwise
pwd
git status
git log --oneline -5
```

Share the complete output for review. After confirming the directory and Git state, start the existing Expo app:

```bash
npx expo start
```

Scan the QR code using Expo Go on the Android phone and confirm that the starter screen loads. Then proceed to Micro-milestone 0.2 and the remaining setup checks.

---

## 9. Definition of done

The PostWise prototype is ready for the college demonstration when:

- The Android app opens reliably through the intended Expo setup.
- A user can enter an address or PIN code manually.
- The app communicates with the Express backend.
- The backend searches actual imported postal records in PostgreSQL.
- Matching candidates are ranked using explainable, repeatable rules.
- Unknown PIN codes are not fabricated.
- The UI clearly represents no-match and uncertain-match cases.
- OCR-assisted input works if included in the demonstration.
- Search history works if included in the demonstration.
- The repository contains understandable documentation and a meaningful Git history.

**Guiding principle:** Build a small working feature, understand it, verify it, and then move to the next milestone.
