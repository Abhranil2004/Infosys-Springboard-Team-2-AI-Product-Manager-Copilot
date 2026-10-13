<p align="center">
  <img src="assets/infosys-springboard-logo.png" alt="Infosys Springboard" width="320" />
</p>

<h1 align="center">AI Product Manager Copilot</h1>

<p align="center">
  <strong>Infosys Springboard Team 2</strong>
</p>

<p align="center">
  AI-powered customer feedback analysis, feature prioritization, requirements generation, and product roadmap planning.
</p>

---

## 📌 About the Project

AI Product Manager Copilot is an AI-powered platform designed to help product teams understand customer feedback and turn it into actionable product decisions.

The system analyzes customer reviews, support tickets, and feature requests to identify recurring pain points, prioritize improvements, generate Product Requirement Documents (PRDs), create user stories, and support roadmap planning.

## 🎯 Project Objectives

- Analyze customer feedback from multiple sources.
- Identify recurring user pain points, themes, and trends.
- Aggregate similar feature requests.
- Prioritize features using configurable scoring and impact analysis.
- Generate PRDs, user stories, and acceptance criteria.
- Support product roadmap planning and reporting.
- Provide a conversational assistant for product-related questions.

## ✨ Planned Features

- **Feedback ingestion:** Import customer feedback and support tickets.
- **Feedback intelligence:** Classify feedback and extract common themes.
- **Feature prioritization:** Rank feature requests using demand and impact signals.
- **AI documentation:** Generate PRDs, user stories, and acceptance criteria.
- **Roadmap planning:** Organize proposed features into development stages.
- **Insights dashboard:** Present trends, summaries, and product insights.
- **Conversational assistant:** Ask questions about collected feedback and analysis.

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | ReactJS |
| Main backend | Spring Boot if required by project guidelines; otherwise Python FastAPI |
| Database | MongoDB Atlas |
| AI orchestration | LangChain |
| LLM providers | Groq, Gemini, OpenRouter |

> **Note:** Confirm the required backend framework with your project mentor. If Spring Boot is mandatory, use it for the main application backend and integrate a Python/FastAPI AI service only if a multi-service architecture is permitted.

## 🏗️ High-Level Architecture

```text
ReactJS Frontend
       |
       v
Main Backend (Spring Boot or FastAPI)
       |
       +------> MongoDB Atlas
       |
       +------> AI Service (if separate)
                    |
                    v
             LangChain + LLM Provider
             (Groq / Gemini / OpenRouter)
```

## 🧩 Project Modules

1. User Authentication and Workspace Management
2. Customer Feedback and Support Ticket Ingestion
3. Product Analytics Data Integration
4. Feedback Classification and Theme Extraction
5. Feature Request Aggregation
6. AI-Based Prioritization and Impact Analysis
7. PRD and User Story Generation
8. Roadmap Planning and Visualization
9. Conversational Product Intelligence Assistant
10. Reporting and Insights Dashboard

## 👥 Team

**Infosys Springboard Team 2**

| Team Member | Responsibility |
|---|---|
| Member 1 | Frontend and Dashboard |
| Member 2 | Backend and Database |
| Member 3 | AI Feedback Analysis |
| Member 4 | Feature Aggregation and Prioritization |
| Member 5 | PRD Generation, Roadmap, and AI Assistant |

Replace the generic member labels with your teammates’ names and GitHub usernames.

## 🚀 Getting Started

### Prerequisites

Install the tools needed for the technologies selected by your team:

- Git
- Node.js and npm
- Python and/or Java with the required JDK
- MongoDB Atlas account
- API key for your selected LLM provider

### Setup

1. Clone the repository:

   ```bash
   git clone <YOUR_REPOSITORY_URL>
   cd <YOUR_REPOSITORY_NAME>
   ```

2. Follow the setup instructions in the relevant frontend and backend folders. Add separate instructions once the project structure is finalized.

3. Configure environment variables locally. For example:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   LLM_PROVIDER=groq
   LLM_API_KEY=your_provider_api_key
   ```

4. **Never commit real API keys, passwords, database credentials, or `.env` files.** Add `.env` to `.gitignore` and provide an `.env.example` containing placeholder values only.

## 🗺️ Development Roadmap

- [ ] Finalize requirements and system architecture
- [ ] Set up the repository and development environment
- [ ] Implement feedback upload and database storage
- [ ] Build feedback classification and theme extraction
- [ ] Implement feature aggregation and prioritization
- [ ] Add PRD and user-story generation
- [ ] Build roadmap planning and the conversational assistant
- [ ] Integrate the insights dashboard and reports
- [ ] Test, document, and prepare the final demonstration

## 🤝 Contribution Guidelines

1. Create a feature branch before making changes.
2. Use descriptive commit messages.
3. Keep changes focused and test your work before opening a pull request.
4. Avoid committing secrets, generated files, or unrelated changes.
5. Coordinate API contracts and data formats with the team before integration.

## 🔐 Security

- Store credentials in environment variables or a suitable secrets manager.
- Validate uploaded files and API inputs.
- Apply authentication and authorization to protected endpoints.
- Do not expose LLM API keys in frontend code.
- Use synthetic or authorized customer data for development and testing.

## 📄 Project Status

This repository is for the Infosys Springboard Team 2 project. Update this section as modules are implemented and tested.

## 📜 License

Add a license here if your team or program requires one. Do not assume the project is open source until your team has selected a license.

---

<p align="center">
  <sub>Built by Infosys Springboard Team 2</sub>
</p>
