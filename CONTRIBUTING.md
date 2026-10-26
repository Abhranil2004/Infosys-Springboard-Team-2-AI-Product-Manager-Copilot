# 🤝 Contributing Guidelines

Welcome to the **AI Product Manager Copilot** project! This repository is maintained by **Infosys Springboard Team 2**.

To keep collaboration smooth, organized, and conflict-free across all five team members, please adhere to these guidelines.

---

## 👥 Team Roles & Responsibilities

| Role | Focus Area | Member Placeholder | GitHub Handle |
| :--- | :--- | :--- | :--- |
| **Member 1** | Frontend & Dashboard | `[Member 1 Name]` | `@[username-1]` |
| **Member 2** | Backend & Database | `[Member 2 Name]` | `@[username-2]` |
| **Member 3** | AI Feedback Analysis | `[Member 3 Name]` | `@[username-3]` |
| **Member 4** | Feature Aggregation & Prioritization | `[Member 4 Name]` | `@[username-4]` |
| **Member 5** | PRD Generation, Roadmap & Assistant | `[Member 5 Name]` | `@[username-5]` |

---

## 🌿 Git Branching Strategy

We follow a simplified GitHub Flow:

- **`main`**: Production-ready, stable codebase. Do not commit directly to `main`.
- **Feature Branches**: Every teammate creates an isolated branch for their task.

### Branch Naming Conventions

Use descriptive prefixes:
- `feature/<module-name>` (e.g., `feature/feedback-ingestion`, `feature/auth-login`)
- `fix/<bug-description>` (e.g., `fix/mongodb-connection-timeout`)
- `docs/<doc-name>` (e.g., `docs/api-contracts`)
- `refactor/<component-name>` (e.g., `refactor/prioritization-service`)

---

## 🔄 Daily Workflow for Team Members

1. **Pull Latest Changes**:
   Before starting any work, sync your local `main` branch:
   ```bash
   git checkout main
   git pull origin main
   ```

2. **Create a New Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Atomic Commits**:
   Write clear, imperative commit messages:
   ```bash
   git add .
   git commit -m "feat(feedback): add csv file parsing endpoint"
   ```
   *Commit prefixes:* `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`.

4. **Keep Secrets Safe**:
   - **Never** commit `.env` or files containing API keys, database credentials, or passwords.
   - Always verify with `git status` before committing.

5. **Push and Open a Pull Request (PR)**:
   ```bash
   git push -u origin feature/your-feature-name
   ```
   - Open a PR into `main`.
   - Add a brief description of what was changed and how to test it.
   - Request review from at least one teammate before merging.

---

## 🧪 Code Quality Standards

### Frontend (React + Vite + TypeScript)
- Use functional components with TypeScript types/interfaces.
- Keep components modular inside `src/components/` and page-specific views in `src/pages/`.
- Maintain clean styling and ensure components are responsive.

### Backend (Python + FastAPI)
- Adhere to PEP 8 standards.
- Use Pydantic schemas for request validation and response serialization.
- Document endpoints with clear tags and docstrings for automatic Swagger UI docs (`/docs`).
- Handle exceptions gracefully with HTTP error status codes.

---

## 💬 Getting Help
If you encounter blockers or merge conflicts:
- Ping teammates in your team chat.
- Refer to `docs/` for API contracts and architecture specifications.
