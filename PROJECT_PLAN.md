# Job Portal - Overall Plan

Date: 2026-03-14

## Tech Stack
- Backend: Node.js + Express
- Frontend: React + Tailwind CSS
- ORM: TypeORM
- Database: PostgreSQL


## Product Scope
Build a job portal where employers create job posts and candidates can apply through a public shared job link.

## Core Functional Requirements

### 1) User Authentication
- User login (for authenticated portal access).

### 2) Employer Job Posting
Each job post should include:
- Title
- Description
- Required skills (list)
- Budget / CTC details:
  - Offered CTC (company side)
  - Expected CTC (candidate side, captured at apply time)
- Location

### 3) Job Discovery for Logged-in Users
- View list of jobs.
- Create a new job, including a list of skills.

### 4) Shareable Job Links
- Every job should have a unique shareable URL.
- Link should be easy to copy/share on social media.

### 5) Candidate Application via Shared Link
When a candidate opens a shared job link, they can submit:
- Name
- Email
- Phone
- CV upload
- Expected CTC

## Suggested Delivery Phases
1. Project setup and architecture (monorepo or split frontend/backend).
2. Auth and user model.
3. Job CRUD + skills modeling.
4. Public job detail route + shareable links.
5. Candidate application form + CV upload.


## Notes
This document is the baseline plan to guide future implementation tasks.