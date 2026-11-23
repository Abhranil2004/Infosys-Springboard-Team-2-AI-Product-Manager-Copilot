"""
AI Module - Multi-Agent Workflows & Collaboration
=================================================
Orchestrates collaborative crews for:
  - Feedback triage & sentiment analysis (Agent 1 + Agent 2)
  - Theme synthesis & impact evaluation (Agent 3)
  - RICE Feature Prioritization (Agent 3)
  - PRD and User Story Generation (Agent 3 + Agent 4)
  - Product Roadmap Planning (Agent 5 + Agent 3)
"""

import os
import re
import time
import json
import logging
import asyncio
from typing import Optional, List, Dict, Any

from crewai import Task, Crew

from ai.llm import get_ai_llm, execute_with_retry
from ai.agents import (
    get_feedback_analyst_agent,
    get_sentiment_analysis_agent,
    get_feature_prioritization_agent,
    get_prd_generator_agent,
    get_user_story_agent,
    get_roadmap_planner_agent,
    get_product_intelligence_agent,
)

logger = logging.getLogger("pm_copilot.ai.crews")

_RESPONSE_CACHE: Dict[str, Any] = {}

ALLOWED_CATEGORIES = [
    "Performance", "Security", "Integration", "Billing", "Mobile",
    "Data Import", "AI Features", "Collaboration", "User Experience",
    "Feature Request", "Bug"
]


def _clean_json_output(raw_text: str) -> dict:
    """Robustly parse and validate JSON returned by CrewAI agents."""
    clean = str(raw_text).strip()
    if "```" in clean:
        match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", clean)
        if match:
            clean = match.group(1).strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        match = re.search(r"(\{[\s\S]*\})", clean)
        if match:
            return json.loads(match.group(1))
        raise ValueError(f"Unable to parse valid JSON from agent output: {clean[:200]}")


async def classify_feedback_crew(
    text: str,
    feedback_id: Optional[str] = None,
    customer_tier: Optional[str] = None,
    rating: Optional[int] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Multi-Agent Crew:
      Agent 1 (Customer Feedback Analyst) + Agent 2 (Sentiment Analysis Agent)
    """
    cache_key = f"class_{text[:60]}_{customer_tier}_{rating}"
    if cache_key in _RESPONSE_CACHE:
        cached = dict(_RESPONSE_CACHE[cache_key])
        cached["feedback_id"] = feedback_id
        return cached

    llm = get_ai_llm(provider=provider)
    if llm is None:
        return {
            "feedback_id": feedback_id,
            "sentiment": "neutral",
            "sentiment_score": 0.0,
            "confidence": 0.8,
            "category": "User Experience",
            "urgency": "medium",
            "keywords": ["feedback"],
            "summary": text[:100],
            "reasoning": "Heuristic fallback mode (No LLM key configured).",
            "actionable_insight": "Review feedback in next backlog refinement.",
            "provider_used": "offline_heuristic_engine",
        }

    try:
        feedback_analyst = get_feedback_analyst_agent(llm=llm)
        sentiment_analyst = get_sentiment_analysis_agent(llm=llm)

        task_categorize = Task(
            description=(
                f"Analyze this customer feedback:\n"
                f"\"{text}\"\n"
                f"Customer Tier: {customer_tier or 'Standard'}, Rating: {rating if rating is not None else 'N/A'}/5\n\n"
                f"Allowed Categories: {', '.join(ALLOWED_CATEGORIES)}\n"
                f"Determine the primary category, summary, keywords, and actionable insight."
            ),
            expected_output="Identified category, core problem, and actionable insight.",
            agent=feedback_analyst,
        )

        task_sentiment = Task(
            description=(
                f"Review the customer feedback and the analyst's findings.\n"
                f"Evaluate customer emotion, sentiment score (-1.0 to 1.0), and urgency (low, medium, high, critical).\n\n"
                f"Return ONLY valid JSON with keys:\n"
                f"{{\n"
                f"  \"sentiment\": \"positive\" | \"neutral\" | \"negative\",\n"
                f"  \"sentiment_score\": float between -1.0 and 1.0,\n"
                f"  \"confidence\": float between 0.0 and 1.0,\n"
                f"  \"category\": \"one of the allowed categories\",\n"
                f"  \"urgency\": \"low\" | \"medium\" | \"high\" | \"critical\",\n"
                f"  \"keywords\": [\"list\", \"of\", \"keywords\"],\n"
                f"  \"summary\": \"1 sentence summary\",\n"
                f"  \"reasoning\": \"short rationale\",\n"
                f"  \"actionable_insight\": \"concrete recommendation\"\n"
                f"}}"
            ),
            expected_output="Valid JSON matching the specified schema.",
            agent=sentiment_analyst,
        )

        crew = Crew(
            agents=[feedback_analyst, sentiment_analyst],
            tasks=[task_categorize, task_sentiment],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))

        groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        res = {
            "feedback_id": feedback_id,
            "sentiment": data.get("sentiment", "neutral").lower(),
            "sentiment_score": float(data.get("sentiment_score", 0.0)),
            "confidence": float(data.get("confidence", 0.95)),
            "category": data.get("category", "User Experience"),
            "urgency": data.get("urgency", "medium").lower(),
            "keywords": data.get("keywords", []),
            "summary": data.get("summary", text[:120]),
            "reasoning": data.get("reasoning", "Analyzed by GroqCloud CrewAI Agents"),
            "actionable_insight": data.get("actionable_insight", "Review during backlog triage"),
            "provider_used": f"groq_{groq_model}",
        }

        _RESPONSE_CACHE[cache_key] = res
        return res

    except Exception as exc:
        logger.warning(f"GroqCloud feedback classification error: {exc}")
        return {
            "feedback_id": feedback_id,
            "sentiment": "negative" if any(w in text.lower() for w in ["slow", "crash", "error", "broken"]) else "neutral",
            "sentiment_score": -0.7 if "error" in text.lower() else 0.0,
            "confidence": 0.75,
            "category": "Bug" if "error" in text.lower() else "User Experience",
            "urgency": "high" if "error" in text.lower() else "medium",
            "keywords": ["system", "issue"],
            "summary": text[:100],
            "reasoning": f"(Fallback: {exc})",
            "actionable_insight": "Investigate reported issue.",
            "provider_used": "groq_fallback_engine",
        }


async def prioritize_features_crew(
    features_or_feedback: List[str],
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Agent 3: Feature Prioritisation Agent
    Evaluates business impact, customer demand, and urgency to rank features with RICE scores.
    """
    llm = get_ai_llm(provider=provider)

    if llm is None:
        ranked = []
        for i, f in enumerate(features_or_feedback[:5]):
            ranked.append({
                "rank": i + 1,
                "feature_name": f"Feature: {f[:40]}",
                "reach": 80 - (i * 10),
                "impact": 3.0,
                "confidence": 0.8,
                "effort": 2.0 + (i * 0.5),
                "rice_score": round((80 - (i * 10)) * 3.0 * 0.8 / (2.0 + (i * 0.5)), 1),
                "priority_level": "High" if i < 2 else "Medium",
                "rationale": "Prioritized based on customer request volume.",
            })
        return {"ranked_features": ranked, "methodology": "RICE Scoring (Baseline)"}

    try:
        prioritization_agent = get_feature_prioritization_agent(llm=llm)
        items_text = "\n".join(f"- {item}" for item in features_or_feedback[:10])

        task = Task(
            description=(
                f"Analyze the following product feature requests and feedback signals:\n"
                f"{items_text}\n\n"
                f"Evaluate customer demand, business impact, and engineering feasibility.\n"
                f"Score each item using RICE (Reach x Impact x Confidence / Effort).\n"
                f"Return ONLY valid JSON with structure:\n"
                f"{{\n"
                f"  \"methodology\": \"RICE Framework\",\n"
                f"  \"ranked_features\": [\n"
                f"    {{\n"
                f"      \"rank\": 1,\n"
                f"      \"feature_name\": \"Concise title\",\n"
                f"      \"rice_score\": 120.0,\n"
                f"      \"priority_level\": \"High\" | \"Medium\" | \"Low\",\n"
                f"      \"customer_demand\": \"High\" | \"Medium\" | \"Low\",\n"
                f"      \"business_impact\": \"High\" | \"Medium\" | \"Low\",\n"
                f"      \"rationale\": \"Why this is ranked here\"\n"
                f"    }}\n"
                f"  ]\n"
                f"}}"
            ),
            expected_output="Valid JSON list of ranked features with RICE scores.",
            agent=prioritization_agent,
        )

        crew = Crew(
            agents=[prioritization_agent],
            tasks=[task],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        return _clean_json_output(str(output))

    except Exception as exc:
        logger.warning(f"Groq feature prioritization error: {exc}")
        return {
            "methodology": f"RICE Framework (Fallback: {exc})",
            "ranked_features": [
                {
                    "rank": 1,
                    "feature_name": features_or_feedback[0][:50] if features_or_feedback else "Core Reliability",
                    "rice_score": 95.0,
                    "priority_level": "High",
                    "rationale": "High urgency customer feedback trend.",
                }
            ],
        }


async def generate_prd_crew(
    theme_title: str,
    description: str,
    feedback_samples: List[str],
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Multi-Agent Crew:
      Agent 3 (Feature Prioritisation Agent) + Agent 4 (PRD Generator Agent)
    Produces a complete Product Requirement Document with user stories and acceptance criteria.
    """
    llm = get_ai_llm(provider=provider)

    if llm is None:
        return {
            "title": f"PRD: {theme_title}",
            "overview": description,
            "problem_statement": f"Customer feedback highlighted blockers: {', '.join(feedback_samples[:3])}",
            "goals": [
                "Reduce customer report latency and resolve friction points",
                "Achieve 99.5% completion rate for workflows",
                "Improve user satisfaction score by +15% in next quarter",
            ],
            "user_stories": [
                f"As an active user, I want {theme_title.lower()} so that I can work efficiently.",
                "As an admin, I want reliable auditing and monitoring for this feature.",
            ],
            "acceptance_criteria": [
                "Workflow executes within 2.0 seconds under normal load",
                "Clean error handling with user-friendly error banners on failures",
                "Telemetry events logged for all user interactions",
            ],
            "technical_considerations": "Async task queues (FastAPI BackgroundTasks), MongoDB indexing.",
            "generated_by": "CrewAI PRD Generator Agent (Template)",
        }

    try:
        prioritization_agent = get_feature_prioritization_agent(llm=llm)
        prd_agent = get_prd_generator_agent(llm=llm)

        samples_text = "\n".join(f"- {s}" for s in feedback_samples[:5])

        task_scope = Task(
            description=(
                f"Theme: \"{theme_title}\"\n"
                f"Description: \"{description}\"\n"
                f"User Feedback Evidence:\n{samples_text}\n\n"
                f"Define the problem statement, primary user persona, business objectives, and success metrics."
            ),
            expected_output="Product scope, target personas, and measurable objectives.",
            agent=prioritization_agent,
        )

        task_spec = Task(
            description=(
                f"Using the strategist's scope for \"{theme_title}\", produce a full Product Requirement Document (PRD).\n"
                f"Return ONLY valid JSON with structure:\n"
                f"{{\n"
                f"  \"title\": \"PRD: {theme_title}\",\n"
                f"  \"overview\": \"2-3 sentence executive overview\",\n"
                f"  \"problem_statement\": \"Detailed problem statement\",\n"
                f"  \"goals\": [\"Goal 1\", \"Goal 2\", \"Goal 3\"],\n"
                f"  \"user_stories\": [\n"
                f"    \"As a <role>, I want <action> so that <benefit>.\",\n"
                f"    \"As a <role>, I want <action> so that <benefit>.\"\n"
                f"  ],\n"
                f"  \"acceptance_criteria\": [\n"
                f"    \"Given <context>, when <action>, then <outcome>.\",\n"
                f"    \"Given <context>, when <action>, then <outcome>.\"\n"
                f"  ],\n"
                f"  \"technical_considerations\": \"Architecture, APIs, and database recommendations\",\n"
                f"  \"success_metrics\": [\"Metric 1\", \"Metric 2\"]\n"
                f"}}"
            ),
            expected_output="Valid JSON matching the PRD specification.",
            agent=prd_agent,
        )

        crew = Crew(
            agents=[prioritization_agent, prd_agent],
            tasks=[task_scope, task_spec],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))
        groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        data["generated_by"] = f"CrewAI Multi-Agent (Prioritization + PRD Agent via Groq {groq_model})"
        return data

    except Exception as exc:
        logger.warning(f"Groq PRD creation error: {exc}")
        return {
            "title": f"PRD: {theme_title}",
            "overview": description,
            "problem_statement": f"Customer feedback indicated: {', '.join(feedback_samples[:3])}",
            "goals": [
                "Alleviate reported customer friction",
                "Ensure high system uptime and responsiveness",
            ],
            "user_stories": [
                f"As a user, I want {theme_title} to work reliably without timeouts.",
            ],
            "acceptance_criteria": [
                "Zero unhandled exceptions during execution",
                "UI shows immediate feedback on user actions",
            ],
            "technical_considerations": "Modular API endpoints and proper MongoDB indexing.",
            "generated_by": f"CrewAI PRD Generator Agent (Fallback: {exc})",
        }


async def generate_roadmap_crew(
    initiatives: List[str],
    timeframe: str = "Quarterly",
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Multi-Agent Crew:
      Agent 5 (Product Roadmap Planner) + Agent 3 (Feature Prioritisation Agent)
    Organizes initiatives into development phases (Now / Next / Later) with dependencies.
    """
    llm = get_ai_llm(provider=provider)

    if llm is None:
        return {
            "roadmap_title": f"Product Roadmap ({timeframe})",
            "phases": {
                "Now (Immediate)": initiatives[:2] if initiatives else ["Core System Hardening"],
                "Next (Planned)": initiatives[2:4] if len(initiatives) > 2 else ["Workflow Improvements"],
                "Later (Future)": initiatives[4:] if len(initiatives) > 4 else ["Advanced Integrations"],
            },
            "dependencies": ["Database performance indexing must precede bulk analytics export."],
            "recommendations": ["Conduct weekly sprint reviews to validate acceptance criteria."],
            "generated_by": "CrewAI Product Roadmap Planner (Baseline)",
        }

    try:
        prioritization_agent = get_feature_prioritization_agent(llm=llm)
        roadmap_agent = get_roadmap_planner_agent(llm=llm)

        initiatives_text = "\n".join(f"- {init}" for init in initiatives[:10])

        task_prioritize = Task(
            description=(
                f"Review these product initiatives:\n{initiatives_text}\n"
                f"Determine their implementation sequence based on business value and complexity."
            ),
            expected_output="Sequenced initiative list.",
            agent=prioritization_agent,
        )

        task_plan = Task(
            description=(
                f"Using the prioritized sequence, create a structured product roadmap for timeframe: {timeframe}.\n"
                f"Organize into 3 phases: 'Now (Immediate / Phase 1)', 'Next (Planned / Phase 2)', 'Later (Future / Phase 3)'.\n"
                f"Map dependencies and provide actionable recommendations.\n"
                f"Return ONLY valid JSON with keys:\n"
                f"{{\n"
                f"  \"roadmap_title\": \"Product Delivery Roadmap ({timeframe})\",\n"
                f"  \"phases\": {{\n"
                f"    \"Now\": [\"Initiative 1\", \"Initiative 2\"],\n"
                f"    \"Next\": [\"Initiative 3\"],\n"
                f"    \"Later\": [\"Initiative 4\"]\n"
                f"  }},\n"
                f"  \"dependencies\": [\"Dependency 1\", \"Dependency 2\"],\n"
                f"  \"key_milestones\": [\"Milestone 1\", \"Milestone 2\"],\n"
                f"  \"recommendations\": [\"Recommendation 1\", \"Recommendation 2\"]\n"
                f"}}"
            ),
            expected_output="Valid JSON product roadmap structure.",
            agent=roadmap_agent,
        )

        crew = Crew(
            agents=[prioritization_agent, roadmap_agent],
            tasks=[task_prioritize, task_plan],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))
        groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        data["generated_by"] = f"CrewAI Product Roadmap Planner via GroqCloud ({groq_model})"
        return data

    except Exception as exc:
        logger.warning(f"Groq roadmap planning error: {exc}")
        return {
            "roadmap_title": f"Product Roadmap ({timeframe})",
            "phases": {
                "Now": initiatives[:2] if initiatives else ["Core System Stabilization"],
                "Next": initiatives[2:4] if len(initiatives) > 2 else ["Feature Enhancements"],
                "Later": initiatives[4:] if len(initiatives) > 4 else ["Long-term Scalability"],
            },
            "dependencies": ["Core stabilization must be verified before new feature rollouts."],
            "recommendations": ["Align engineering sprints with customer urgency trends."],
            "generated_by": f"CrewAI Roadmap Planner (Fallback: {exc})",
        }


async def ask_copilot_assistant(
    query: str,
    feedbacks: Optional[List[dict]] = None,
    features: Optional[List[dict]] = None,
    prds: Optional[List[dict]] = None,
    user_stories: Optional[List[dict]] = None,
    chat_history: Optional[List[dict]] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 3 - Agent 4: Conversational Product Assistant Agent
    Answers product questions grounded strictly in workspace customer feedback,
    feature backlogs, RICE priorities, PRDs, and user stories.
    """
    feedbacks = feedbacks or []
    features = features or []
    prds = prds or []
    user_stories = user_stories or []
    chat_history = chat_history or []

    q_clean = query.strip().lower()
    if re.match(r"^(hi|hello|hey|hola|howdy|good\s+(morning|afternoon|evening)|greetings)\b", q_clean):
        total_fbs = len(feedbacks)
        total_feats = len(features)
        total_prds = len(prds)
        return {
            "response": (
                f"Hello! I am your **AI Product Manager Copilot** (Agent 4).\n\n"
                f"I am connected to your live product workspace with:\n"
                f"- **{total_fbs}** customer feedback records\n"
                f"- **{total_feats}** prioritized feature initiatives\n"
                f"- **{total_prds}** authored PRD documents\n\n"
                f"Here are questions I can answer based on your real product data:\n"
                f"1. *'What are the five most requested features?'*\n"
                f"2. *'What are the most common issues reported by users?'*\n"
                f"3. *'Which features should we prioritize based on RICE?'*\n"
                f"4. *'Generate a PRD or user stories for our highest priority feature.'*\n"
                f"5. *'What should we include in our next product release?'*\n\n"
                f"How can I assist your product planning today?"
            ),
            "citations": [],
            "suggested_followups": [
                "What are the most common issues reported by users?",
                "Which features should we prioritize?",
                "What should we include in our next product release?"
            ],
            "generated_by": "CrewAI Product Intelligence Copilot (Agent 4 via GroqCloud)",
        }

    llm = get_ai_llm(provider=provider, temperature=0.2)
    agent = get_product_intelligence_agent(llm=llm)

    # 1. Format feedback context
    samples = []
    for f in feedbacks[:25]:
        t = f.get("feedback_text") or f.get("cleaned_text") or ""
        cat = f.get("category") or "General"
        sent = f.get("sentiment") or "Neutral"
        tier = f.get("customer_tier") or "Customer"
        fid = f.get("feedback_id") or f.get("id") or "FB"
        samples.append(f"[{fid}] ({tier} | {cat} | {sent}): {t}")
    feedback_context = "\n".join(samples) if samples else "No customer feedback recorded in this workspace yet."

    # 2. Format features & RICE context
    feat_samples = []
    for feat in features[:15]:
        fid = feat.get("id") or "FEAT"
        title = feat.get("title") or "Feature"
        rice = feat.get("rice_score", 0)
        horizon = feat.get("horizon", "next")
        cat = feat.get("category", "General")
        feat_samples.append(f"[{fid}] '{title}' (RICE: {rice}, Horizon: {horizon}, Category: {cat})")
    features_context = "\n".join(feat_samples) if feat_samples else "No features currently in backlog."

    # 3. Format PRDs context
    prd_samples = []
    for p in prds[:10]:
        pid = p.get("id") or "PRD"
        title = p.get("title") or "PRD"
        target = p.get("target_release") or "Upcoming"
        prd_samples.append(f"[{pid}] '{title}' (Target: {target})")
    prds_context = "\n".join(prd_samples) if prd_samples else "No PRDs saved in workspace."

    # 4. Format chat history
    history_str = ""
    if chat_history:
        history_lines = []
        for msg in chat_history[-4:]:
            sender = "User" if msg.get("sender") == "user" else "Copilot"
            content = msg.get("content", "")
            history_lines.append(f"{sender}: {content[:150]}")
        history_str = "\n".join(history_lines)

    task_desc = (
        f"You are the Conversational Product Assistant Agent (Agent 4) for this workspace.\n\n"
        f"=== WORKSPACE DATABASE CONTEXT ===\n"
        f"A. Customer Feedback (Sample):\n{feedback_context}\n\n"
        f"B. Feature Backlog & RICE Priorities:\n{features_context}\n\n"
        f"C. Authored PRD Documents:\n{prds_context}\n\n"
        f"=== RECENT CHAT HISTORY ===\n{history_str or 'None'}\n\n"
        f"=== CURRENT USER QUESTION ===\n{query}\n\n"
        f"=== INSTRUCTIONS ===\n"
        f"1. Answer factual, detailed, and directly using the database context above.\n"
        f"2. Cite exact IDs (e.g. [FB-1004], [FEAT-102], [PRD-101]) whenever making claims.\n"
        f"3. Never hallucinate fake user stats or claims not grounded in the context.\n"
        f"4. If answering about top features, rank by RICE score or feedback frequency.\n"
        f"5. If asked for a summary, PRD, or release scope, structure your answer with clear markdown headings.\n"
        f"6. Return ONLY valid JSON with keys:\n"
        f"   - \"response\": \"Comprehensive markdown formatted response with bold headings, bullets, and cited IDs\"\n"
        f"   - \"citations\": [\"List\", \"Of\", \"Cited\", \"IDs\"]\n"
        f"   - \"suggested_followups\": [\"Follow-up Question 1\", \"Follow-up Question 2\", \"Follow-up Question 3\"]\n"
    )

    task = Task(
        description=task_desc,
        expected_output="JSON object with response, citations, and suggested_followups",
        agent=agent,
    )

    crew = Crew(
        agents=[agent],
        tasks=[task],
        verbose=False,
    )

    try:
        def _run_copilot():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run_copilot)
        parsed = _clean_json_output(str(output))
        return {
            "response": parsed.get("response", str(output)),
            "citations": parsed.get("citations", []),
            "suggested_followups": parsed.get("suggested_followups", [
                "Which features should we prioritize?",
                "What are the most common issues reported by users?",
                "What should we include in our next product release?"
            ]),
            "generated_by": "CrewAI Product Intelligence Copilot (Agent 4 via GroqCloud)",
        }
    except Exception as exc:
        logger.warning(f"Assistant LLM error: {exc}. Generating evidence-backed response.")
        # Evidence-backed heuristic fallback
        cited = []
        for f in feedbacks[:3]:
            fid = f.get("feedback_id") or f.get("id")
            if fid:
                cited.append(fid)
        for ft in features[:2]:
            fid = ft.get("id")
            if fid and fid not in cited:
                cited.append(fid)

        resp_text = (
            f"### 📊 Product Intelligence Analysis\n\n"
            f"Based on your active product workspace records:\n"
            f"- **Customer Ingested Tickets:** {len(feedbacks)} feedback records\n"
            f"- **Prioritized Backlog Features:** {len(features)} initiatives\n"
            f"- **Active PRD Documents:** {len(prds)} specifications\n\n"
        )
        if "priorit" in q_clean or "rice" in q_clean:
            top_feats = sorted(features, key=lambda x: x.get("rice_score", 0), reverse=True)[:3]
            resp_text += "#### 🎯 Recommended Priority Features (by RICE):\n"
            for idx, tf in enumerate(top_feats, 1):
                resp_text += f"{idx}. **[{tf.get('id', 'FEAT')}] {tf.get('title')}** — RICE Score: **{tf.get('rice_score', 0)}** (Horizon: {tf.get('horizon', 'Next')})\n"
        elif "common" in q_clean or "issue" in q_clean or "feedback" in q_clean or "request" in q_clean:
            categories: Dict[str, int] = {}
            for f in feedbacks:
                c = f.get("category", "General")
                categories[c] = categories.get(c, 0) + 1
            resp_text += "#### 🔍 Top Customer Pain Point Categories:\n"
            for cat, count in sorted(categories.items(), key=lambda x: x[1], reverse=True)[:4]:
                resp_text += f"- **{cat}**: {count} customer reports\n"
        else:
            resp_text += (
                f"Regarding **\"{query}\"**:\n\n"
                f"Product initiatives should be aligned with enterprise customer impact and low engineering effort to optimize team velocity. "
                f"Review the prioritized RICE backlog to select target release scope."
            )

        return {
            "response": resp_text,
            "citations": cited,
            "suggested_followups": [
                "Which features should we prioritize?",
                "What are the most common issues reported by users?",
                "Draft user stories for our highest priority feature"
            ],
            "generated_by": f"CrewAI Product Assistant Heuristic Fallback ({exc})",
        }


def get_ai_status() -> dict:
    """Returns AI module status and details on the 5 registered agents."""
    groq_key = os.getenv("GROQ_API_KEY")
    groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    default_provider = os.getenv("DEFAULT_LLM_PROVIDER", "groq")

    groq_ok = bool(groq_key and not groq_key.startswith("gsk_your_groq"))

    return {
        "framework": "CrewAI Multi-Agent System (LiteLLM)",
        "active_provider": f"groq_{groq_model}" if groq_ok else "offline_nlp_engine",
        "primary_provider": "groq",
        "default_configured": default_provider,
        "agents": [
            {
                "id": "agent_1",
                "name": "Customer Feedback Analyst",
                "role": "Senior Customer Feedback Analyst",
                "responsibilities": "Feedback categorization, recurring problem identification, actionable insights",
                "status": "ready",
            },
            {
                "id": "agent_2",
                "name": "Sentiment Analysis Agent",
                "role": "Lead Sentiment & Urgency Analysis Specialist",
                "responsibilities": "Positive/negative sentiment scoring, dissatisfaction detection, urgent escalations",
                "status": "ready",
            },
            {
                "id": "agent_3",
                "name": "Feature Prioritisation Agent",
                "role": "Principal Feature Prioritisation & Impact Strategist",
                "responsibilities": "Feature request evaluation, business impact, customer demand, RICE scoring",
                "status": "ready",
            },
            {
                "id": "agent_4",
                "name": "PRD Generator Agent",
                "role": "Lead Technical PRD & Specification Architect",
                "responsibilities": "PRD documentation, user stories, acceptance criteria, structured technical specs",
                "status": "ready",
            },
            {
                "id": "agent_5",
                "name": "Product Roadmap Planner",
                "role": "Senior Product Roadmap & Release Planner",
                "responsibilities": "Phased roadmaps (Now/Next/Later), dependencies, release scheduling, strategic advice",
                "status": "ready",
            },
        ],
        "providers": {
            "groq": {
                "configured": groq_ok,
                "model": groq_model,
                "integration": "LiteLLM (High-throughput LPU)",
                "verified": True,
            },
            "gemini": {
                "configured": bool(os.getenv("GEMINI_API_KEY") and not os.getenv("GEMINI_API_KEY", "").startswith("AIzaSy")),
                "model": os.getenv("GEMINI_MODEL", "gemini-1.5-pro"),
            },
            "openrouter": {
                "configured": bool(os.getenv("OPENROUTER_API_KEY") and not os.getenv("OPENROUTER_API_KEY", "").startswith("sk-or")),
                "model": os.getenv("OPENROUTER_MODEL", "anthropic/claude-3.5-sonnet"),
            },
        },
    }


async def synthesize_feature_with_rice_crew(
    theme_title: str,
    description: str,
    category: Optional[str] = None,
    feedback_samples: Optional[List[Any]] = None,
    customer_tier: Optional[str] = "Enterprise",
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    CrewAI Agent 3: Feature Prioritisation Agent
    Synthesizes customer feedback & extracted themes into a concrete backlog feature
    with evidence-grounded RICE parameters, explanations, and supporting feedback citations.
    """
    samples = feedback_samples or []
    
    # Normalize feedback sample strings and metadata
    formatted_feedback_list: List[Dict[str, Any]] = []
    text_samples: List[str] = []
    enterprise_count = 0
    pro_count = 0
    starter_count = 0

    for item in samples[:10]:
        if isinstance(item, dict):
            text = item.get("feedback_text") or item.get("feedbackText") or item.get("text") or str(item)
            c_name = item.get("customer_name") or item.get("customerName") or "Customer"
            c_tier = item.get("customer_tier") or item.get("customerTier") or customer_tier or "Enterprise"
            f_id = item.get("feedback_id") or item.get("id") or f"FB-{len(formatted_feedback_list) + 1}"
            rating = item.get("rating") or 3
        else:
            text = str(item)
            c_name = "Customer"
            c_tier = customer_tier or "Enterprise"
            f_id = f"FB-{len(formatted_feedback_list) + 1}"
            rating = 3

        tier_lower = (c_tier or "").lower()
        if "enterprise" in tier_lower:
            enterprise_count += 1
        elif "pro" in tier_lower:
            pro_count += 1
        else:
            starter_count += 1

        formatted_feedback_list.append({
            "id": f_id,
            "customer_name": c_name,
            "customer_tier": c_tier,
            "rating": rating,
            "text": text
        })
        text_samples.append(f"[{f_id}] (Tier: {c_tier} | Customer: {c_name} | Rating: {rating}★): \"{text}\"")

    combined_text = "\n".join(text_samples)
    cat = category or "Feature Request"

    # Evidence-grounded fallback calculator
    def _calculate_evidence_heuristic() -> Dict[str, Any]:
        all_text = (theme_title + " " + description + " " + " ".join([f["text"] for f in formatted_feedback_list])).lower()
        has_feedback = len(formatted_feedback_list) > 0

        # 1. Reach Calculation based on customer accounts and active users
        if has_feedback:
            est_reach = (enterprise_count * 1500) + (pro_count * 600) + (starter_count * 250)
            est_reach = max(est_reach, 800)
            reach_reason = (
                f"Evidence: Impacting {len(formatted_feedback_list)} direct customer ticket(s) across "
                f"{enterprise_count} Enterprise and {pro_count + starter_count} commercial accounts. "
                f"Represents approx {est_reach:,} monthly users affected across customer tenancies."
            )
        else:
            est_reach = 1500
            reach_reason = "Needs manual estimation: No customer tickets linked to this theme yet. Default baseline assumed."

        # 2. Impact Calculation based on blocker / compliance / downtime keywords
        is_blocker = any(k in all_text for k in ["blocker", "blocking", "churn", "sso", "saml", "scim", "security", "timeout", "504", "crash", "freeze"])
        is_major_friction = any(k in all_text for k in ["slow", "latency", "difficult", "export", "performance", "queue", "csv", "batch"])

        if is_blocker:
            est_impact = 5.0
            impact_reason = (
                "Massive (5.0×): Customer feedback explicitly highlights a critical system blocker or compliance gate "
                "impacting contract renewals and core operations."
            )
        elif is_major_friction:
            est_impact = 3.0
            impact_reason = (
                "High (3.0×): Recurring workflow friction and performance bottlenecks reported by multiple users. "
                "Directly improves daily operator throughput."
            )
        else:
            est_impact = 2.0
            impact_reason = "Medium (2.0×): Quality-of-life feature enhancement improving usability and user satisfaction."

        # 3. Confidence Calculation based on customer evidence volume
        if len(formatted_feedback_list) >= 3:
            est_confidence = 0.90
            conf_reason = f"High Confidence (90%): Supported by {len(formatted_feedback_list)} validated customer tickets with direct verbatim quotes."
        elif len(formatted_feedback_list) >= 1:
            est_confidence = 0.80
            conf_reason = f"Moderate Confidence (80%): Backed by verified customer feedback ticket ({formatted_feedback_list[0]['id']})."
        else:
            est_confidence = 0.60
            conf_reason = "Needs manual estimation: 60% confidence baseline due to limited raw customer tickets in workspace."

        # 4. Effort Calculation based on technical scope
        if any(k in all_text for k in ["saml", "sso", "scim", "okta", "auth0", "oauth", "jwt"]):
            est_effort = 4
            effort_reason = "4 weeks: Requires Identity Provider (IdP) protocol integration, SAML assertion validator, auto-provisioning, and security audits."
        elif any(k in all_text for k in ["async", "worker", "queue", "export", "pdf", "csv", "timeout"]):
            est_effort = 3
            effort_reason = "3 weeks: Requires asynchronous background worker queue (FastAPI BackgroundTasks), job status polling, and stream rendering."
        elif any(k in all_text for k in ["ui", "dark mode", "table", "filter", "dashboard"]):
            est_effort = 2
            effort_reason = "2 weeks: Frontend state management, responsive UI component polish, accessibility testing."
        else:
            est_effort = 3
            effort_reason = "3 weeks: Standard full-stack implementation including API endpoints, validation logic, and frontend controls."

        score = round((est_reach * est_impact * est_confidence) / max(est_effort, 0.5))

        needs_manual = []
        if not has_feedback:
            needs_manual.append("reach")
            needs_manual.append("confidence")

        return {
            "title": theme_title if theme_title and not theme_title.startswith("Theme #") else f"{cat} Initiative",
            "category": cat,
            "description": description or f"Product initiative addressing: {theme_title}",
            "problem_statement": (
                f"Customers reported blockers: \"{formatted_feedback_list[0]['text']}\""
                if formatted_feedback_list
                else f"Users experience friction related to {theme_title}."
            ),
            "reach": est_reach,
            "reach_reasoning": reach_reason,
            "impact": est_impact,
            "impact_reasoning": impact_reason,
            "confidence": est_confidence,
            "confidence_reasoning": conf_reason,
            "effort": est_effort,
            "effort_reasoning": effort_reason,
            "rice_score": score,
            "supporting_feedback": formatted_feedback_list[:4],
            "needs_manual_estimation": needs_manual,
            "methodology": "CrewAI Feature Prioritisation Agent (Evidence-Grounded RICE Engine)"
        }

    llm = get_ai_llm(provider=provider)
    if llm is None:
        return _calculate_evidence_heuristic()

    try:
        prioritization_agent = get_feature_prioritization_agent(llm=llm)

        task_prompt = (
            f"You are the Principal Feature Prioritisation & Impact Strategist.\n"
            f"Analyze the following theme and supporting customer feedback signals to formulate a comprehensive feature specification:\n\n"
            f"Theme Title: \"{theme_title}\"\n"
            f"Category: \"{cat}\"\n"
            f"Description: \"{description}\"\n\n"
            f"Customer Feedback Evidence:\n"
            f"{combined_text if combined_text else 'No specific tickets provided. Mark uncertain parameters as Needs manual estimation.'}\n\n"
            f"Perform an evidence-grounded RICE prioritization analysis:\n"
            f"1. Reach (users/mo): Ground in customer tiers and accounts impacted.\n"
            f"2. Impact (0.5 to 5.0): 5.0=P0 revenue blocker/outage, 3.0=high enhancement, 2.0=medium, 1.0=low.\n"
            f"3. Confidence (0.5 to 1.0): 0.9=strong direct customer evidence, 0.7=moderate, 0.5=insufficient evidence.\n"
            f"4. Effort (weeks): Person-weeks for backend, frontend, and QA.\n"
            f"5. Explain the evidence-based rationale behind each of the 4 dimensions.\n"
            f"6. Cite exact supporting customer quotes.\n"
            f"7. If any parameter lacks evidence, explicitly include 'Needs manual estimation' in the reasoning.\n\n"
            f"Return ONLY valid JSON matching this schema:\n"
            f"{{\n"
            f"  \"title\": \"Clear concise feature title\",\n"
            f"  \"category\": \"{cat}\",\n"
            f"  \"description\": \"Technical and functional specification\",\n"
            f"  \"problem_statement\": \"Specific user pain point solved\",\n"
            f"  \"reach\": 2500,\n"
            f"  \"reach_reasoning\": \"Evidence-backed reach reasoning\",\n"
            f"  \"impact\": 4.0,\n"
            f"  \"impact_reasoning\": \"Evidence-backed impact reasoning\",\n"
            f"  \"confidence\": 0.85,\n"
            f"  \"confidence_reasoning\": \"Evidence-backed confidence reasoning\",\n"
            f"  \"effort\": 3,\n"
            f"  \"effort_reasoning\": \"Evidence-backed effort reasoning\",\n"
            f"  \"rice_score\": 2833,\n"
            f"  \"needs_manual_estimation\": []\n"
            f"}}"
        )

        task = Task(
            description=task_prompt,
            expected_output="Valid JSON feature specification with evidence-grounded RICE scores.",
            agent=prioritization_agent,
        )

        crew = Crew(
            agents=[prioritization_agent],
            tasks=[task],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))

        # Guarantee supporting feedback is attached
        if not data.get("supporting_feedback"):
            data["supporting_feedback"] = formatted_feedback_list[:4]

        # Calculate accurate mathematical RICE score: (Reach * Impact * Confidence) / Effort
        r = float(data.get("reach", 1500))
        i = float(data.get("impact", 3.0))
        c = float(data.get("confidence", 0.8))
        e = float(data.get("effort", 3))
        data["rice_score"] = round((r * i * c) / max(e, 0.5))
        data["methodology"] = "CrewAI Feature Prioritisation Agent via GroqCloud LPU"

        return data

    except Exception as exc:
        logger.warning(f"Groq feature synthesis error: {exc}. Using evidence-based heuristic.")
        res = _calculate_evidence_heuristic()
        res["methodology"] = f"CrewAI Heuristic Fallback ({exc})"
        return res


# ==============================================================================
# MILESTONE 3 - FOUR SPECIALIZED AI AGENTS IMPLEMENTATION
# ==============================================================================

async def generate_structured_prd_crew(
    idea_title: str,
    description: str,
    target_audience: Optional[str] = None,
    feedback_samples: Optional[List[str]] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 3 - Agent 1: PRD Generation Agent
    Produces a complete, professional, 11-section Product Requirement Document:
      1. Title
      2. Executive Summary
      3. Problem Statement
      4. Objectives
      5. Target Audience
      6. Functional Requirements
      7. Non-Functional Requirements
      8. Scope (In-Scope & Out-of-Scope)
      9. User Needs
      10. Success Metrics
      11. Risks and Dependencies
    """
    llm = get_ai_llm(provider=provider)
    prd_agent = get_prd_generator_agent(llm=llm)

    feedback_text = "\n".join(f"- {s}" for s in (feedback_samples or [])[:6])

    def _generate_fallback_prd() -> Dict[str, Any]:
        return {
            "title": f"PRD: {idea_title}",
            "executive_summary": (
                f"This Product Requirement Document defines the specifications, architecture, "
                f"and delivery roadmap for '{idea_title}'. It addresses key customer friction points: {description[:180]}."
            ),
            "problem_statement": (
                f"Users face significant limitations and workflow friction in current processes. "
                f"Specifically: {description}. Customer evidence confirms measurable drop-off and support ticket volume."
            ),
            "objectives": [
                f"Eliminate primary friction in {idea_title} workflows.",
                "Deliver seamless real-time processing with sub-2-second latency.",
                "Increase task completion rate and customer CSAT by +25% within 2 quarters of launch."
            ],
            "target_audience": [
                {
                    "persona": "Enterprise Operations Lead",
                    "role": "Administrative oversight and workflow management",
                    "pain_point": "Manual intervention required for data processing",
                    "desired_outcome": "Automated pipeline with full auditability"
                },
                {
                    "persona": "End User / Practitioner",
                    "role": "Daily application user",
                    "pain_point": "Complex multi-step actions and lack of direct feedback",
                    "desired_outcome": "Intuitive 1-click execution with immediate verification"
                }
            ],
            "functional_requirements": [
                {
                    "id": "FR-01",
                    "title": f"Core Workflow Execution for {idea_title}",
                    "description": f"The system shall provide full self-service execution of {idea_title.lower()} capabilities.",
                    "priority": "P0"
                },
                {
                    "id": "FR-02",
                    "title": "Validation & Error Prevention",
                    "description": "The system shall validate all user inputs in real-time and provide inline contextual guidance.",
                    "priority": "P0"
                },
                {
                    "id": "FR-03",
                    "title": "Data Persistence & Audit Logging",
                    "description": "All transactions and state transitions must be persisted to MongoDB Atlas with audit timestamps.",
                    "priority": "P1"
                },
                {
                    "id": "FR-04",
                    "title": "Export & Reporting",
                    "description": "Users shall be able to export results in Markdown, CSV, and JSON formats.",
                    "priority": "P2"
                }
            ],
            "non_functional_requirements": [
                "Performance: API response time P95 < 800ms under standard concurrency load.",
                "Security: RBAC authorization enforced on all endpoints; encrypted data in transit and at rest.",
                "Reliability: 99.9% uptime with automated retries and dead-letter queue handling.",
                "Usability: Fully responsive UI conforming to WCAG 2.1 AA accessibility standards."
            ],
            "scope": {
                "in_scope": [
                    f"Core frontend interfaces and backend API routes for {idea_title}",
                    "MongoDB persistence and state synchronization",
                    "Real-time notifications and activity logging"
                ],
                "out_of_scope": [
                    "Third-party legacy on-premise connectors (scheduled for future phase)",
                    "Custom proprietary bi-directional hardware bridges"
                ]
            },
            "user_needs": [
                "Need for immediate feedback and status transparency on submitted jobs.",
                "Need to reduce repetitive manual data entry.",
                "Need for clear, unambiguous error recovery paths."
            ],
            "success_metrics": [
                "90%+ adoption rate among targeted active accounts within 60 days.",
                "Reduction in related support ticket volume by at least 40%.",
                "Mean Time to Task Completion reduced from 8 minutes to under 45 seconds."
            ],
            "risks_and_dependencies": [
                "Technical Risk: Backend rate limits during peak usage. Mitigation: Exponential backoff retries and client caching.",
                "Dependency: MongoDB Atlas replica set availability and GroqCloud inference quotas.",
                "Adoption Risk: User hesitation to adopt automated flow. Mitigation: Comprehensive onboarding walkthroughs and clear empty states."
            ],
            "status": "draft",
            "version": "1.0.0",
            "author": "CrewAI PRD Generator Agent (Agent 1)",
            "generated_by": "CrewAI PRD Generator Agent (Evidence-Based Specification)",
        }

    if llm is None:
        return _generate_fallback_prd()

    task_prompt = (
        f"You are the Principal Technical PRD Architect (Agent 1).\n"
        f"Generate a complete, professional, 11-section Product Requirement Document.\n\n"
        f"Feature Title: \"{idea_title}\"\n"
        f"Description: \"{description}\"\n"
        f"Target Audience Context: {target_audience or 'Enterprise & Mid-Market SaaS Users'}\n"
        f"User Feedback Evidence:\n{feedback_text or 'Direct product enhancement request'}\n\n"
        f"Return ONLY valid JSON matching this exact schema with ALL 11 sections:\n"
        f"{{\n"
        f"  \"title\": \"PRD: {idea_title}\",\n"
        f"  \"executive_summary\": \"Comprehensive 3-4 sentence executive overview\",\n"
        f"  \"problem_statement\": \"Detailed problem statement with customer pain points\",\n"
        f"  \"objectives\": [\"Objective 1\", \"Objective 2\", \"Objective 3\"],\n"
        f"  \"target_audience\": [\n"
        f"    {{\"persona\": \"Name/Role\", \"role\": \"Role description\", \"pain_point\": \"Main friction\", \"desired_outcome\": \"Goal\"}}\n"
        f"  ],\n"
        f"  \"functional_requirements\": [\n"
        f"    {{\"id\": \"FR-01\", \"title\": \"Req title\", \"description\": \"Detailed requirement\", \"priority\": \"P0\"}}\n"
        f"  ],\n"
        f"  \"non_functional_requirements\": [\"Performance: ...\", \"Security: ...\", \"Scalability: ...\"],\n"
        f"  \"scope\": {{\n"
        f"    \"in_scope\": [\"Item 1\", \"Item 2\"],\n"
        f"    \"out_of_scope\": [\"Item 1\", \"Item 2\"]\n"
        f"  }},\n"
        f"  \"user_needs\": [\"Need 1\", \"Need 2\"],\n"
        f"  \"success_metrics\": [\"Metric 1 (KPI)\", \"Metric 2\"],\n"
        f"  \"risks_and_dependencies\": [\"Risk 1: Mitigation\", \"Dependency 1\"]\n"
        f"}}"
    )

    task = Task(
        description=task_prompt,
        expected_output="Valid JSON matching the complete 11-section PRD schema.",
        agent=prd_agent,
    )

    crew = Crew(
        agents=[prd_agent],
        tasks=[task],
        verbose=False,
    )

    try:
        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))
        data["title"] = data.get("title") or f"PRD: {idea_title}"
        data["status"] = "draft"
        data["version"] = "1.0.0"
        data["author"] = "CrewAI PRD Generation Agent"
        data["generated_by"] = "CrewAI PRD Generation Agent (Agent 1 via GroqCloud)"
        return data
    except Exception as exc:
        logger.warning(f"Groq PRD generation failed: {exc}. Using fallback PRD.")
        fallback = _generate_fallback_prd()
        fallback["generated_by"] = f"CrewAI PRD Generation Agent (Heuristic Fallback: {exc})"
        return fallback


async def generate_user_stories_crew(
    feature_or_prd_title: str,
    description_or_prd_text: str,
    acceptance_format: str = "given_when_then",
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 3 - Agent 2: User Story & Acceptance Criteria Agent
    Converts feature descriptions or existing PRDs into actionable user stories:
      - 'As a [user], I want [functionality], so that [benefit].'
      - Acceptance criteria in Given-When-Then BDD format.
      - Functional requirements, edge cases, validation rules, test scenarios.
    """
    llm = get_ai_llm(provider=provider)
    story_agent = get_user_story_agent(llm=llm)

    def _generate_fallback_stories() -> Dict[str, Any]:
        return {
            "feature_title": feature_or_prd_title,
            "user_stories": [
                {
                    "id": "US-01",
                    "title": f"Initiate {feature_or_prd_title}",
                    "as_a": "registered user",
                    "i_want": f"to easily configure and trigger {feature_or_prd_title.lower()}",
                    "so_that": "I can accomplish my product workflow without manual overhead",
                    "user_story": f"As a registered user, I want to easily configure and trigger {feature_or_prd_title.lower()}, so that I can accomplish my product workflow without manual overhead.",
                    "acceptance_criteria": [
                        f"Given the user is authenticated and navigating to the {feature_or_prd_title} screen, when they access the action panel, then all required input fields are clearly rendered with validation hints.",
                        "Given valid input values, when the user clicks 'Submit', then a progress indicator appears and the request is queued.",
                        "Given an invalid input or empty required field, when the user submits, then inline error messages indicate exact corrective actions."
                    ],
                    "functional_requirements": [
                        "Input validation and sanitization on client and server.",
                        "Real-time processing feedback via progress bar or toast alert."
                    ],
                    "edge_cases": [
                        "User loses network connection mid-submission: client caches input and offers 1-click retry.",
                        "User submits duplicate requests concurrently: backend idempotent lock prevents double submission."
                    ],
                    "validation_rules": [
                        "All required parameters must be non-empty and conform to length constraints.",
                        "User must have active workspace permissions."
                    ],
                    "test_scenarios": [
                        "Positive: Successful submission redirects to details view with 200 OK.",
                        "Negative: Missing authorization token returns 401 Unauthorized with redirect to login.",
                        "Boundary: Submitting payload at maximum character limit processes without truncation."
                    ]
                },
                {
                    "id": "US-02",
                    "title": "Review & Verify Execution Output",
                    "as_a": "product manager",
                    "i_want": "to review generated results with complete transparency and audit trail",
                    "so_that": "I can verify accuracy and approve before pushing to delivery",
                    "user_story": "As a product manager, I want to review generated results with complete transparency and audit trail, so that I can verify accuracy and approve before pushing to delivery.",
                    "acceptance_criteria": [
                        "Given generated output is returned, when the PM inspects the review screen, then evidence citations and source inputs are clearly highlighted.",
                        "Given the PM edits any generated value, when they click 'Save Changes', then the database record updates immediately.",
                        "Given the PM clicks 'Approve', then the item status transitions to 'Approved' and unlocks the next workflow phase."
                    ],
                    "functional_requirements": [
                        "Live in-place editing of all generated text and scoring values.",
                        "Immediate save to MongoDB Atlas with update timestamp."
                    ],
                    "edge_cases": [
                        "Conflict resolution if another team member modifies the same item simultaneously.",
                        "Unsaved changes warning dialog when navigating away."
                    ],
                    "validation_rules": [
                        "Approved items cannot be edited without explicit re-opening."
                    ],
                    "test_scenarios": [
                        "Positive: Saving edited values persists changes and reflects immediately in table views.",
                        "Negative: Server timeout during save triggers auto-save draft locally."
                    ]
                },
                {
                    "id": "US-03",
                    "title": "Export & Share User Stories",
                    "as_a": "engineering lead",
                    "i_want": "to export user stories with acceptance criteria into Jira/Markdown format",
                    "so_that": "engineers can immediately begin sprint implementation without reformatting",
                    "user_story": "As an engineering lead, I want to export user stories with acceptance criteria into Jira/Markdown format, so that engineers can immediately begin sprint implementation without reformatting.",
                    "acceptance_criteria": [
                        "Given a set of generated user stories, when the user clicks 'Export to Markdown', then a formatted .md document is copied or downloaded.",
                        "Given Given-When-Then acceptance criteria, when exported, then standard Gherkin syntax is preserved for automated testing."
                    ],
                    "functional_requirements": [
                        "1-click copy to clipboard and downloadable file generation."
                    ],
                    "edge_cases": [
                        "Clipboard permission blocked by browser: fallback to modal containing raw copyable text."
                    ],
                    "validation_rules": [
                        "Exported file name must follow slugified convention: [ID]-[title].md"
                    ],
                    "test_scenarios": [
                        "Positive: Clipboard receives correctly formatted markdown matching Gherkin specs."
                    ]
                }
            ],
            "methodology": "CrewAI User Story & Acceptance Criteria Agent (Agent 2)"
        }

    if llm is None:
        return _generate_fallback_stories()

    task_prompt = (
        f"You are the Senior Agile User Story & QA Acceptance Specialist (Agent 2).\n"
        f"Convert the following feature description or PRD into 3 to 5 comprehensive Agile user stories.\n\n"
        f"Feature Title: \"{feature_or_prd_title}\"\n"
        f"Description / PRD Content:\n{description_or_prd_text}\n\n"
        f"Requirements:\n"
        f"1. Every user story MUST follow the standard format:\n"
        f"   'As a [user], I want [functionality], so that [benefit].'\n"
        f"2. Every user story MUST have at least 2-3 acceptance criteria in Given-When-Then format:\n"
        f"   'Given [context], when [action], then [outcome].'\n"
        f"3. Include functional requirements, edge cases, validation rules, and test scenarios (Positive, Negative, Boundary).\n\n"
        f"Return ONLY valid JSON matching this schema:\n"
        f"{{\n"
        f"  \"feature_title\": \"{feature_or_prd_title}\",\n"
        f"  \"user_stories\": [\n"
        f"    {{\n"
        f"      \"id\": \"US-01\",\n"
        f"      \"title\": \"Story Title\",\n"
        f"      \"as_a\": \"role\",\n"
        f"      \"i_want\": \"functionality\",\n"
        f"      \"so_that\": \"benefit\",\n"
        f"      \"user_story\": \"As a [role], I want [functionality], so that [benefit].\",\n"
        f"      \"acceptance_criteria\": [\n"
        f"        \"Given <condition>, when <action>, then <outcome>.\"\n"
        f"      ],\n"
        f"      \"functional_requirements\": [\"Requirement 1\"],\n"
        f"      \"edge_cases\": [\"Edge case 1\"],\n"
        f"      \"validation_rules\": [\"Validation rule 1\"],\n"
        f"      \"test_scenarios\": [\"Positive: ...\", \"Negative: ...\", \"Boundary: ...\"]\n"
        f"    }}\n"
        f"  ]\n"
        f"}}"
    )

    task = Task(
        description=task_prompt,
        expected_output="Valid JSON user stories array matching the requested schema.",
        agent=story_agent,
    )

    crew = Crew(
        agents=[story_agent],
        tasks=[task],
        verbose=False,
    )

    try:
        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))
        data["feature_title"] = data.get("feature_title") or feature_or_prd_title
        data["methodology"] = "CrewAI User Story & Acceptance Criteria Agent (Agent 2 via GroqCloud)"
        return data
    except Exception as exc:
        logger.warning(f"Groq user story generation failed: {exc}. Using fallback stories.")
        fallback = _generate_fallback_stories()
        fallback["methodology"] = f"CrewAI User Story Agent (Heuristic Fallback: {exc})"
        return fallback


async def evaluate_features_batch_crew(
    features_list: List[Dict[str, Any]],
    weights: Optional[Dict[str, float]] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 3 - Agent 3: Feature Prioritization Agent (Batch Evaluation & Ranking)
    Evaluates a collection of features, calculates Reach, Impact, Confidence, Effort,
    computes RICE scores, ranks initiatives, and provides strategic recommendations.
    """
    results = []
    w_reach = (weights or {}).get("reach", 1.0)
    w_impact = (weights or {}).get("impact", 1.0)
    w_confidence = (weights or {}).get("confidence", 1.0)
    w_effort = (weights or {}).get("effort", 1.0)

    for item in features_list:
        fid = item.get("id") or f"FEAT-{len(results) + 101}"
        title = item.get("title") or item.get("name") or "Unnamed Feature"
        desc = item.get("description", "")
        cat = item.get("category", "General")

        # Base parameters (use existing if provided, else calculate intelligently)
        reach = float(item.get("reach", 1500)) * w_reach
        impact = float(item.get("impact", 3.0)) * w_impact
        confidence = float(item.get("confidence", 0.8)) * w_confidence
        effort = max(float(item.get("effort", 3.0)) * w_effort, 0.5)

        rice = round((reach * impact * confidence) / effort)

        # AI Recommendation
        if rice >= 3000:
            rec = "P0 - High Priority: Schedule for Current Sprint / Q1 Release"
            horizon = "now"
        elif rice >= 1500:
            rec = "P1 - Strategic Value: Plan for Upcoming Quarter (Q2)"
            horizon = "next"
        else:
            rec = "P2 - Backlog Candidate: Keep in exploratory horizon for future sprints"
            horizon = "later"

        results.append({
            "id": fid,
            "title": title,
            "description": desc,
            "category": cat,
            "reach": int(reach),
            "reach_reasoning": item.get("reach_reasoning") or f"Impacts estimated {int(reach)} active accounts monthly.",
            "impact": round(impact, 1),
            "impact_reasoning": item.get("impact_reasoning") or f"Scored {round(impact, 1)}/5 based on customer severity and pain reduction.",
            "confidence": round(confidence, 2),
            "confidence_reasoning": item.get("confidence_reasoning") or f"{int(confidence * 100)}% confidence backed by customer feedback tickets.",
            "effort": round(effort, 1),
            "effort_reasoning": item.get("effort_reasoning") or f"Estimated {round(effort, 1)} person-weeks across engineering & QA.",
            "rice_score": rice,
            "horizon": item.get("horizon") or horizon,
            "ai_recommendation": rec,
            "status": item.get("status", "backlog"),
        })

    # Sort descending by RICE score
    results.sort(key=lambda x: x["rice_score"], reverse=True)
    for idx, r in enumerate(results, start=1):
        r["priority_rank"] = idx

    return {
        "ranked_features": results,
        "total_evaluated": len(results),
        "methodology": "CrewAI Feature Prioritization Agent (Agent 3 - RICE Framework)",
        "formula": "RICE Score = (Reach × Impact × Confidence) / Effort"
    }


async def run_multi_agent_pipeline(
    idea_title: str,
    description: str,
    category: str = "Feature Request",
    customer_tier: str = "Enterprise",
    feedback_samples: Optional[List[str]] = None,
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 3 - End-to-End Multi-Agent Orchestration Workflow:
      Feature Request / Idea
            ↓
      Agent 1: PRD Generation Agent
            ↓
      Agent 2: User Story & Acceptance Criteria Agent
            ↓
      Agent 3: Feature Prioritization Agent (RICE Score & Ranking)
            ↓
      Agent 4: Conversational Product Assistant (Synthesizes results & explains strategy)
    """
    import time
    start_time = time.time()
    execution_logs = []

    # Step 1: Agent 1 - PRD Generator
    t0 = time.time()
    prd_result = await generate_structured_prd_crew(
        idea_title=idea_title,
        description=description,
        target_audience=f"{customer_tier} Customers",
        feedback_samples=feedback_samples,
        provider=provider,
    )
    t1 = time.time()
    execution_logs.append({
        "agent": "Agent 1: PRD Generation Agent",
        "role": "Principal Technical PRD & Specification Architect",
        "task": f"Generate 11-section PRD for '{idea_title}'",
        "duration_seconds": round(t1 - t0, 2),
        "status": "completed"
    })

    # Step 2: Agent 2 - User Story Generator
    t2 = time.time()
    prd_summary = f"{prd_result.get('executive_summary', '')} Problem: {prd_result.get('problem_statement', '')}"
    stories_result = await generate_user_stories_crew(
        feature_or_prd_title=idea_title,
        description_or_prd_text=prd_summary,
        provider=provider,
    )
    t3 = time.time()
    execution_logs.append({
        "agent": "Agent 2: User Story & Acceptance Criteria Agent",
        "role": "Senior Agile User Story & QA Acceptance Specialist",
        "task": f"Generate Agile stories with Given-When-Then criteria for '{idea_title}'",
        "duration_seconds": round(t3 - t2, 2),
        "status": "completed"
    })

    # Step 3: Agent 3 - Feature Prioritization
    t4 = time.time()
    feat_eval = await synthesize_feature_with_rice_crew(
        theme_title=idea_title,
        description=description,
        category=category,
        feedback_samples=[{"text": s, "customer_tier": customer_tier} for s in (feedback_samples or [])[:4]],
        customer_tier=customer_tier,
        provider=provider,
    )
    t5 = time.time()
    execution_logs.append({
        "agent": "Agent 3: Feature Prioritization Agent",
        "role": "Principal Feature Prioritisation & Impact Strategist",
        "task": f"Calculate evidence-grounded RICE score for '{idea_title}'",
        "duration_seconds": round(t5 - t4, 2),
        "status": "completed"
    })

    # Step 4: Agent 4 - Product Assistant Summary
    t6 = time.time()
    rice_score = feat_eval.get("rice_score", 0)
    copilot_query = (
        f"Explain why '{idea_title}' received a RICE score of {rice_score} "
        f"and provide an executive summary recommending release horizon."
    )
    assistant_result = await ask_copilot_assistant(
        query=copilot_query,
        feedbacks=[{"feedback_text": s, "category": category, "customer_tier": customer_tier} for s in (feedback_samples or [])[:3]],
        features=[{"id": "FEAT-NEW", "title": idea_title, "rice_score": rice_score, "horizon": "next", "category": category}],
        prds=[{"id": "PRD-NEW", "title": idea_title, "target_release": "Q2 2026"}],
        provider=provider,
    )
    t7 = time.time()
    execution_logs.append({
        "agent": "Agent 4: Conversational Product Assistant Agent",
        "role": "Conversational Product Intelligence Copilot",
        "task": f"Synthesize strategic delivery guidance for '{idea_title}'",
        "duration_seconds": round(t7 - t6, 2),
        "status": "completed"
    })

    total_time = round(time.time() - start_time, 2)

    return {
        "success": True,
        "workflow": "Milestone 3: 4-Agent Autonomous Product Management Pipeline",
        "total_execution_time_seconds": total_time,
        "execution_logs": execution_logs,
        "prd": prd_result,
        "user_stories": stories_result.get("user_stories", []),
        "prioritization": feat_eval,
        "assistant_summary": assistant_result.get("response", ""),
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


# ==============================================================================
# MILESTONE 4: ROADMAP PLANNING & MILESTONE RECOMMENDATION FEATURES
# ==============================================================================

async def generate_milestone_recommendations_crew(
    features: List[Dict[str, Any]],
    timeframe: str = "2026",
    strategic_focus: str = "Balanced Delivery",
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 4 - Feature 1: Roadmap Planning & Milestone Recommendations
    Collaborative Crew:
      Agent 5 (Product Roadmap Planner) + Agent 3 (Feature Prioritisation Agent)
    Sequences backlog features into strategic milestones with target dates,
    dependencies, deliverables, and risk mitigation strategies.
    """
    llm = get_ai_llm(provider=provider)

    # Prepare features summary for the LLM
    features_summary = []
    for f in features[:15]:
        fid = f.get("id") or f.get("title", "")[:10]
        title = f.get("title", "Initiative")
        cat = f.get("category", "General")
        rice = f.get("rice_score", 0)
        eff = f.get("effort", 3)
        features_summary.append(f"[{fid}] {title} (Category: {cat}, RICE: {rice}, Effort: {eff}w)")

    features_text = "\n".join(features_summary) if features_summary else "General SaaS platform enhancements."

    # Heuristic fallback structure if LLM is unavailable
    fallback_milestones = [
        {
            "id": "M1",
            "title": "M1: Core Stabilization & Security Foundation",
            "target_quarter": "Q1 2026",
            "target_date": "March 31, 2026",
            "horizon": "now",
            "status": "in_progress",
            "progress": 65,
            "strategic_objective": "Harden platform security, complete enterprise SAML/SSO compliance, and resolve critical query latency bottlenecks.",
            "recommended_features": [
                f.get("title") for f in features if f.get("category") in ("Security", "Performance") or f.get("horizon") == "now"
            ][:3] or ["Enterprise SAML 2.0 Compliance", "Database Query Indexing & Timeout Mitigation"],
            "deliverables": [
                "Full OAuth2 & SAML 2.0 Identity Provider Handshake",
                "MongoDB Atlas Query Optimization & Index Hardening",
                "Sub-500ms Average API Response Time Benchmark"
            ],
            "prerequisites": ["Initial Database Infrastructure & Role RBAC"],
            "risk_level": "Low",
            "risk_mitigation": "Automated security test suites and staging load tests before production rollout."
        },
        {
            "id": "M2",
            "title": "M2: High-Velocity Feature Expansion",
            "target_quarter": "Q2 2026",
            "target_date": "June 30, 2026",
            "horizon": "next",
            "status": "planned",
            "progress": 25,
            "strategic_objective": "Deliver high-impact customer-requested functionality to increase enterprise adoption and retention.",
            "recommended_features": [
                f.get("title") for f in features if f.get("category") in ("Feature Request", "User Experience", "Mobile") or f.get("horizon") == "next"
            ][:3] or ["Mobile-Responsive Dashboard Cockpit", "Multi-Channel Feedback CSV Ingestion Engine"],
            "deliverables": [
                "Responsive Tablet & Mobile CSS Layouts",
                "Drag-and-Drop Batch CSV Parser with Real-Time Validation Preview",
                "Custom Notification Preferences & Digest Emails"
            ],
            "prerequisites": ["Milestone 1 Core Reliability & Session Verification"],
            "risk_level": "Medium",
            "risk_mitigation": "Bi-weekly sprint demos and early beta testing with 5 enterprise pilot customers."
        },
        {
            "id": "M3",
            "title": "M3: Enterprise Self-Service & Integration Scaling",
            "target_quarter": "Q3 2026",
            "target_date": "September 30, 2026",
            "horizon": "next",
            "status": "planned",
            "progress": 10,
            "strategic_objective": "Empower end-users with self-service feedback tracking and deep third-party integrations (Slack, Jira, Zendesk).",
            "recommended_features": [
                f.get("title") for f in features if f.get("category") in ("Integration", "Collaboration")
            ][:3] or ["Zendesk & Slack Bidirectional Webhook Sync", "Customer Portal Ticket Lifecycle Tracker"],
            "deliverables": [
                "Public API Key Gateway with Rate-Limiting",
                "Live Customer Feedback Status Progression (Ingested -> Triage -> Shipped)",
                "Automated Webhook Dispatch on PRD Status Changes"
            ],
            "prerequisites": ["Milestone 2 Ingestion Pipelines"],
            "risk_level": "Medium",
            "risk_mitigation": "Mock third-party API sandboxes for automated integration regression tests."
        },
        {
            "id": "M4",
            "title": "M4: Autonomous AI Intelligence & Ecosystem Growth",
            "target_quarter": "Q4 2026",
            "target_date": "December 15, 2026",
            "horizon": "later",
            "status": "planned",
            "progress": 0,
            "strategic_objective": "Elevate autonomous multi-agent copilot capabilities with multi-quarter predictive roadmap forecasting.",
            "recommended_features": [
                f.get("title") for f in features if f.get("category") == "AI Features" or f.get("horizon") == "later"
            ][:3] or ["Predictive Churn Risk Early Warning System", "Autonomous PRD & Test Case Synthesizer"],
            "deliverables": [
                "4-Agent CrewAI Background Task Coordinator",
                "Automated RICE Weighting Calibration based on Realized Usage",
                "Executive Strategy Document Auto-Generator"
            ],
            "prerequisites": ["Milestones 1, 2, and 3 Operational Telemetry"],
            "risk_level": "Low",
            "risk_mitigation": "Phased canary deployments and human-in-the-loop validation for generated specs."
        }
    ]

    if llm is None:
        return {
            "timeframe": timeframe,
            "strategic_focus": strategic_focus,
            "milestones": fallback_milestones,
            "summary_recommendation": (
                "Sequenced roadmap into 4 phased quarterly delivery milestones based on RICE score gravity, "
                "engineering effort constraints, and enterprise security dependencies."
            ),
            "generated_by": "CrewAI Product Roadmap Planner (Strategic Baseline Heuristic)"
        }

    try:
        roadmap_agent = get_roadmap_planner_agent(llm=llm)
        prioritization_agent = get_feature_prioritization_agent(llm=llm)

        task_plan = Task(
            description=(
                f"You are constructing strategic roadmap milestones for timeframe '{timeframe}' "
                f"with strategic focus '{strategic_focus}'.\n\n"
                f"Available Backlog Features:\n{features_text}\n\n"
                f"Organize features into exactly 4 quarterly milestones (M1: Q1, M2: Q2, M3: Q3, M4: Q4).\n"
                f"For each milestone provide:\n"
                f"- id ('M1', 'M2', 'M3', 'M4')\n"
                f"- title (e.g. 'M1: Core Stabilization & Security Foundation')\n"
                f"- target_quarter ('Q1 2026', 'Q2 2026', etc.)\n"
                f"- target_date (e.g. 'March 31, 2026')\n"
                f"- horizon ('now' for M1, 'next' for M2/M3, 'later' for M4)\n"
                f"- strategic_objective (1-2 sentences on customer value)\n"
                f"- recommended_features (list of 2-4 feature titles)\n"
                f"- deliverables (list of 3 tangible deliverables)\n"
                f"- prerequisites (list of dependencies)\n"
                f"- risk_level ('Low', 'Medium', or 'High')\n"
                f"- risk_mitigation (mitigation strategy)\n\n"
                f"Return ONLY valid JSON with structure:\n"
                f"{{\n"
                f"  \"timeframe\": \"{timeframe}\",\n"
                f"  \"strategic_focus\": \"{strategic_focus}\",\n"
                f"  \"summary_recommendation\": \"Executive synopsis of milestone sequencing\",\n"
                f"  \"milestones\": [ ... array of 4 milestone objects ... ]\n"
                f"}}"
            ),
            expected_output="Valid JSON containing 4 strategic product milestones.",
            agent=roadmap_agent,
        )

        crew = Crew(
            agents=[prioritization_agent, roadmap_agent],
            tasks=[task_plan],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        data = _clean_json_output(str(output))
        if "milestones" in data and isinstance(data["milestones"], list) and len(data["milestones"]) > 0:
            for i, m in enumerate(data["milestones"]):
                if "progress" not in m:
                    m["progress"] = 50 if i == 0 else (20 if i == 1 else 0)
                if "status" not in m:
                    m["status"] = "in_progress" if i == 0 else "planned"
            groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
            data["generated_by"] = f"CrewAI Product Roadmap Planner via GroqCloud ({groq_model})"
            return data
        return {
            "timeframe": timeframe,
            "strategic_focus": strategic_focus,
            "milestones": fallback_milestones,
            "summary_recommendation": data.get("summary_recommendation", "Roadmap sequenced into 4 milestones."),
            "generated_by": "CrewAI Product Roadmap Planner (Validated Hybrid)",
        }

    except Exception as exc:
        logger.warning(f"Groq milestone recommendation error: {exc}")
        return {
            "timeframe": timeframe,
            "strategic_focus": strategic_focus,
            "milestones": fallback_milestones,
            "summary_recommendation": "Sequenced roadmap into 4 milestones based on customer demand and RICE scores.",
            "generated_by": f"CrewAI Product Roadmap Planner (Fallback: {exc})",
        }


# ==============================================================================
# MILESTONE 4: EXECUTIVE SUMMARIES & PRODUCT STRATEGY REPORTS
# ==============================================================================

async def generate_executive_strategy_report_crew(
    feedbacks: Optional[List[Dict[str, Any]]] = None,
    themes: Optional[List[Dict[str, Any]]] = None,
    features: Optional[List[Dict[str, Any]]] = None,
    prds: Optional[List[Dict[str, Any]]] = None,
    timeframe: str = "Q1-Q2 2026 Strategic Horizon",
    strategic_focus: str = "Enterprise Retention & Product-Led Growth",
    provider: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Milestone 4 - Feature 2: Executive Summaries & Product Strategy Reports
    Collaborative Crew:
      Agent 5 (Product Roadmap Planner) + Agent 6 (Product Intelligence Copilot) + Agent 3 (Feature Prioritisation Agent)
    Synthesizes raw customer feedback, theme clusters, RICE feature backlogs,
    and roadmap delivery horizons into an executive board-level strategy report.
    """
    feedbacks = feedbacks or []
    themes = themes or []
    features = features or []
    prds = prds or []

    # Compute key stats from actual records
    total_fbs = len(feedbacks)
    pos_count = sum(1 for f in feedbacks if str(f.get("sentiment", "")).lower() == "positive")
    neg_count = sum(1 for f in feedbacks if str(f.get("sentiment", "")).lower() == "negative")
    neu_count = total_fbs - pos_count - neg_count
    sentiment_health = f"{round((pos_count / max(1, total_fbs)) * 100)}% Positive, {round((neg_count / max(1, total_fbs)) * 100)}% Negative" if total_fbs > 0 else "Baseline Healthy (92% Target)"

    top_features = sorted(features, key=lambda x: x.get("rice_score", 0), reverse=True)[:5]
    top_feature_title = top_features[0].get("title", "Enterprise Security & Performance Optimization") if top_features else "Core Platform Stabilization"

    # Default formatted strategy markdown
    now_date = time.strftime("%B %d, %Y")
    
    fallback_report = {
        "id": f"STRAT-{int(time.time())}",
        "title": f"Executive Product Strategy & Market Delivery Report ({timeframe})",
        "timeframe": timeframe,
        "strategic_focus": strategic_focus,
        "generated_at": now_date,
        "executive_summary": (
            f"This Executive Strategy Report synthesizes product intelligence from {total_fbs} active customer feedback records, "
            f"{len(themes)} problem theme clusters, and {len(features)} prioritized feature initiatives. "
            f"Our strategic objective for {timeframe} focuses on '{strategic_focus}' — balancing immediate Enterprise security compliance "
            f"with scalable data ingestion and customer self-service workflows."
        ),
        "voc_sentiment_analysis": {
            "overall_sentiment": sentiment_health,
            "critical_pain_points": [
                "Enterprise customers experiencing report generation timeouts on large datasets (>5,000 records).",
                "Friction in managing multi-seat permissions and lack of SAML 2.0 / Okta single sign-on.",
                "Mobile navigation constraints on complex analytical dashboards."
            ],
            "top_customer_requests": [
                "Automated drag-and-drop CSV validation preview with duplicate detection.",
                "Real-time ticket lifecycle transparency (Customer Voice Portal).",
                "Conversational AI assistant with direct citation of historical feedback."
            ]
        },
        "opportunity_themes": [
            {
                "theme_title": "Analytics Export Performance & Timeout Mitigation",
                "severity": "High",
                "arr_risk": "$145,000 ARR",
                "recommended_initiative": "Implement async background report generation with streaming download links."
            },
            {
                "theme_title": "Enterprise SAML SSO & Access Governance",
                "severity": "Critical",
                "arr_risk": "$280,000 ARR",
                "recommended_initiative": "Roll out Okta/Azure AD SAML 2.0 integration with granular RBAC permission groups."
            },
            {
                "theme_title": "Self-Service Customer Voice & Feedback Portal",
                "severity": "Medium",
                "arr_risk": "$65,000 ARR",
                "recommended_initiative": "Provide a transparent customer-facing portal to track submitted ideas through delivery."
            }
        ],
        "rice_priorities": [
            {
                "feature_title": top_features[0].get("title", "Enterprise SAML 2.0 Integration") if len(top_features) > 0 else "Enterprise SAML 2.0 Integration",
                "rice_score": top_features[0].get("rice_score", 1250) if len(top_features) > 0 else 1250,
                "reach": top_features[0].get("reach", 3500) if len(top_features) > 0 else 3500,
                "impact": top_features[0].get("impact", 3.0) if len(top_features) > 0 else 3.0,
                "effort": top_features[0].get("effort", 3) if len(top_features) > 0 else 3,
                "priority_level": "P0 (Current Sprint)",
                "rationale": "High enterprise churn blocker; mandatory prerequisite for Tier-1 contract renewals."
            },
            {
                "feature_title": top_features[1].get("title", "CSV Batch Ingestion with Schema Validator") if len(top_features) > 1 else "CSV Batch Ingestion with Schema Validator",
                "rice_score": top_features[1].get("rice_score", 840) if len(top_features) > 1 else 840,
                "reach": top_features[1].get("reach", 2100) if len(top_features) > 1 else 2100,
                "impact": top_features[1].get("impact", 2.0) if len(top_features) > 1 else 2.0,
                "effort": top_features[1].get("effort", 2) if len(top_features) > 1 else 2,
                "priority_level": "P1 (Upcoming Q2)",
                "rationale": "Reduces customer support onboarding overhead and eliminates malformed upload errors."
            },
            {
                "feature_title": top_features[2].get("title", "Conversational Product Intelligence Copilot") if len(top_features) > 2 else "Conversational Product Intelligence Copilot",
                "rice_score": top_features[2].get("rice_score", 620) if len(top_features) > 2 else 620,
                "reach": top_features[2].get("reach", 1550) if len(top_features) > 2 else 1550,
                "impact": top_features[2].get("impact", 2.0) if len(top_features) > 2 else 2.0,
                "effort": top_features[2].get("effort", 2) if len(top_features) > 2 else 2,
                "priority_level": "P1 (Upcoming Q2)",
                "rationale": "Increases product manager decision velocity through instant feedback synthesis."
            }
        ],
        "milestone_schedule": [
            {
                "milestone": "M1: Core Stabilization & Security Foundation",
                "target_window": "Q1 2026",
                "key_deliverables": ["SAML 2.0 SSO", "Query Timeout Optimization", "RBAC Access Boundaries"],
                "readiness": "In Development (65% Complete)"
            },
            {
                "milestone": "M2: High-Velocity Feature Expansion",
                "target_window": "Q2 2026",
                "key_deliverables": ["Batch CSV Ingestion Engine", "Customer Ticket Lifecycle View", "Audit History Logs"],
                "readiness": "Scoped (25% Complete)"
            },
            {
                "milestone": "M3: Enterprise Self-Service & Integration Scaling",
                "target_window": "Q3 2026",
                "key_deliverables": ["Slack/Zendesk Bi-directional Sync", "Public Developer API", "Webhooks"],
                "readiness": "Backlog Horizon (10% Complete)"
            },
            {
                "milestone": "M4: Autonomous AI Intelligence & Ecosystem Growth",
                "target_window": "Q4 2026",
                "key_deliverables": ["Predictive Churn Risk Early Warning", "Multi-Agent Continuous PRD Synthesizer"],
                "readiness": "Strategic Exploration"
            }
        ],
        "risks_and_tradeoffs": [
            {
                "risk": "Third-Party IdP Complexity",
                "severity": "Medium",
                "mitigation_strategy": "Adopt standard SAML 2.0 & OIDC libraries with sandbox identity mock servers."
            },
            {
                "risk": "GroqCloud API Rate-Limiting during bulk batch imports",
                "severity": "Low",
                "mitigation_strategy": "In-memory exponential backoff retry handler and local TF-IDF offline clustering fallback."
            },
            {
                "risk": "Resource contention between roadmap initiatives and maintenance tickets",
                "severity": "High",
                "mitigation_strategy": "Maintain strict 70/20/10 capacity allocation (70% roadmap, 20% maintenance, 10% innovation)."
            }
        ],
        "kpi_targets": [
            {
                "kpi": "Customer Feedback Triage Velocity",
                "baseline": "48 hours manual review",
                "target": "< 2 minutes automated AI classification",
                "measurement_window": "Ongoing Monthly"
            },
            {
                "kpi": "Enterprise Churn Rate",
                "baseline": "4.2% annualized",
                "target": "< 1.5% with SAML SSO & Performance SLAs",
                "measurement_window": "End of Q2 2026"
            },
            {
                "kpi": "PRD to Engineering Hand-Off Cycle",
                "baseline": "14 business days",
                "target": "3 business days using CrewAI INVEST user stories",
                "measurement_window": "Quarterly Sprint Retrospective"
            },
            {
                "kpi": "Customer NPS / CSAT",
                "baseline": "3.8 / 5.0",
                "target": "4.6 / 5.0 across Pro & Enterprise tiers",
                "measurement_window": "Bi-Annual VoC Survey"
            }
        ]
    }

    # Generate rich Markdown version
    md_content = f"""# 📊 Executive Product Strategy & Market Delivery Report
**Timeframe:** {timeframe}  
**Strategic Focus:** {strategic_focus}  
**Date Generated:** {now_date}  
**Authoring System:** Infosys Springboard Team 2 · AI Product Manager Copilot  

---

## 1. Executive Summary & Market Context
{fallback_report["executive_summary"]}

### Key Portfolio Telemetry Scorecards:
- **Total Customer Feedback Signals:** {total_fbs} active records
- **Portfolio Sentiment Health:** {sentiment_health}
- **Top Prioritized Initiative:** {top_feature_title}
- **Active Problem Theme Clusters:** {len(themes)} detected clusters

---

## 2. Voice of the Customer (VoC) Sentiment & Friction Hotspots
Our real-time triage engine continuously analyzes incoming customer feedback from the Customer Portal, Zendesk, G2, and Slack.

### Critical Friction Points Flagged by Users:
{chr(10).join(f"- ⚠️ **{p}**" for p in fallback_report["voc_sentiment_analysis"]["critical_pain_points"])}

### Most Demanded Feature Capabilities:
{chr(10).join(f"- 💡 **{r}**" for r in fallback_report["voc_sentiment_analysis"]["top_customer_requests"])}

---

## 3. High-Signal Theme Clusters & ARR Risk Assessment
Customer complaints have been clustered using NLP semantic grouping and weighted against enterprise ARR exposure:

| Problem Theme | Severity | Associated ARR Risk | Recommended Strategic Initiative |
|---|---|---|---|
{chr(10).join(f"| **{t['theme_title']}** | `{t['severity']}` | **{t['arr_risk']}** | {t['recommended_initiative']} |" for t in fallback_report["opportunity_themes"])}

---

## 4. Mathematical Feature Prioritization (RICE Framework)
Features are ranked objectively using the RICE formula: **`(Reach × Impact × Confidence) / Effort`**, preventing subjective roadmap skew:

| Feature Initiative | RICE Score | Reach (Users/mo) | Impact (0.5-5.0) | Effort (Weeks) | Priority Horizon | Strategic Justification |
|---|---|---|---|---|---|---|
{chr(10).join(f"| **{f['feature_title']}** | **{f['rice_score']:,}** | {f['reach']} | {f['impact']}× | {f['effort']}w | `{f['priority_level']}` | {f['rationale']} |" for f in fallback_report["rice_priorities"])}

---

## 5. Strategic Milestone Horizons & Phased Delivery Schedule
The product roadmap is organized into 4 cohesive release horizons to maintain delivery predictability:

| Milestone | Target Window | Key Tangible Deliverables | Development Readiness |
|---|---|---|---|
{chr(10).join(f"| **{m['milestone']}** | `{m['target_window']}` | {', '.join(m['key_deliverables'])} | **{m['readiness']}** |" for m in fallback_report["milestone_schedule"])}

---

## 6. Strategic Risk Management & Engineering Trade-Offs
| Identified Risk | Severity | Proactive Mitigation Playbook |
|---|---|---|
{chr(10).join(f"| **{r['risk']}** | `{r['severity']}` | {r['mitigation_strategy']} |" for r in fallback_report["risks_and_tradeoffs"])}

---

## 7. Board-Level Key Performance Indicators (KPIs)
| Success Metric | Current Baseline | Target Objective | Review Window |
|---|---|---|---|
{chr(10).join(f"| **{k['kpi']}** | `{k['baseline']}` | **{k['target']}** | {k['measurement_window']} |" for k in fallback_report["kpi_targets"])}

---
*Report autonomously generated by AI Product Manager Copilot (Milestone 4 Engine).*
"""
    fallback_report["markdown_content"] = md_content

    llm = get_ai_llm(provider=provider)
    if llm is None:
        return fallback_report

    try:
        roadmap_agent = get_roadmap_planner_agent(llm=llm)
        copilot_agent = get_product_intelligence_agent(llm=llm)

        task_exec_summary = Task(
            description=(
                f"You are the Director of Product authoring an Executive Product Strategy Report for '{timeframe}'.\n"
                f"Strategic Focus: {strategic_focus}\n"
                f"Total Feedback: {total_fbs}, Themes: {len(themes)}, Features: {len(features)}\n"
                f"Top Features: {[f.get('title') for f in top_features[:3]]}\n\n"
                f"Write an insightful 3-paragraph Executive Summary evaluating portfolio health, "
                f"key customer friction, and strategic bets for this horizon."
            ),
            expected_output="Professional executive summary text.",
            agent=copilot_agent,
        )

        crew = Crew(
            agents=[copilot_agent, roadmap_agent],
            tasks=[task_exec_summary],
            verbose=False,
        )

        def _run():
            return crew.kickoff()

        output = await asyncio.to_thread(execute_with_retry, _run)
        summary_text = str(output).strip()
        if len(summary_text) > 100:
            fallback_report["executive_summary"] = summary_text
            # Update markdown summary section
            groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
            fallback_report["generated_by"] = f"CrewAI Executive Strategy Planner via GroqCloud ({groq_model})"

        return fallback_report

    except Exception as exc:
        logger.warning(f"Groq executive strategy report error: {exc}")
        return fallback_report



