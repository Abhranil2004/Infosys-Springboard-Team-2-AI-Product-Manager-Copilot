"""
AI Module - Specialized CrewAI Agents
====================================
Defines the 5 core product management agents:
  1. Customer Feedback Analyst
  2. Sentiment Analysis Agent
  3. Feature Prioritisation Agent
  4. PRD Generator Agent
  5. Product Roadmap Planner
"""

from typing import Optional, Any
from crewai import Agent


def get_feedback_analyst_agent(llm: Optional[Any] = None) -> Agent:
    """
    Agent 1: Customer Feedback Analyst
    - Analyses customer feedback.
    - Identifies recurring customer problems.
    - Categorises feedback.
    - Extracts actionable insights.
    """
    return Agent(
        role="Senior Customer Feedback Analyst",
        goal="Analyse customer feedback tickets, categorize issues, and extract actionable product insights.",
        backstory=(
            "You are an expert Voice of the Customer (VoC) product researcher. You excel at dissecting "
            "unstructured user reviews and support tickets into precise functional categories and "
            "isolating root causes."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_sentiment_analysis_agent(llm: Optional[Any] = None) -> Agent:
    """
    Agent 2: Sentiment Analysis Agent
    - Identifies positive, negative, and neutral sentiment.
    - Detects customer dissatisfaction.
    - Identifies urgent customer concerns and escalation risks.
    """
    return Agent(
        role="Lead Sentiment & Urgency Analysis Specialist",
        goal="Determine emotional sentiment, quantify satisfaction score, and flag critical customer escalations.",
        backstory=(
            "You are a specialized behavioral analyst focused on customer sentiment nuances. "
            "You spot subtle customer dissatisfaction, enterprise churn risks, and assess true urgency "
            "based on SLA and user tier."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_feature_prioritization_agent(llm: Optional[Any] = None) -> Agent:
    """
    Agent 3: Feature Prioritisation Agent
    - Analyses feature requests.
    - Evaluates business impact.
    - Considers customer demand and urgency.
    - Ranks features based on RICE / MoSCoW criteria.
    """
    return Agent(
        role="Principal Feature Prioritisation & Impact Strategist",
        goal="Rank product opportunities and feature requests based on business impact, customer demand, and urgency.",
        backstory=(
            "You are a senior product strategist with 15+ years of experience in product portfolio ROI. "
            "You utilize RICE (Reach, Impact, Confidence, Effort) and MoSCoW frameworks to prevent wasted "
            "engineering cycles and maximize value."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_prd_generator_agent(llm: Optional[Any] = None) -> Agent:
    """
    Milestone 3 - Agent 1: PRD Generation Agent
    - Author comprehensive, structured Product Requirement Documents.
    - Define problem statement, business objectives, target audience.
    - Specify functional and non-functional requirements.
    - Articulate project scope, user needs, success metrics, risks, and dependencies.
    """
    return Agent(
        role="Principal Technical PRD & Specification Architect",
        goal=(
            "Author complete, professional Product Requirement Documents containing: "
            "Title, Executive Summary, Problem Statement, Objectives, Target Audience, "
            "Functional Requirements, Non-Functional Requirements, Scope, User Needs, "
            "Success Metrics, and Risks & Dependencies."
        ),
        backstory=(
            "You are a master technical writer and Principal Product Manager with 15+ years of experience "
            "authoring high-impact PRDs for hyper-scale platforms. You write crisp, implementation-ready "
            "specifications bridging customer pain points and technical software architecture."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_user_story_agent(llm: Optional[Any] = None) -> Agent:
    """
    Milestone 3 - Agent 2: User Story & Acceptance Criteria Agent
    - Convert product ideas, feature descriptions, and PRDs into actionable user stories.
    - Format stories as 'As a [user], I want [functionality], so that [benefit]'.
    - Generate acceptance criteria in Given-When-Then BDD format.
    - Identify functional requirements, edge cases, validation rules, and test scenarios.
    """
    return Agent(
        role="Senior Agile User Story & QA Acceptance Specialist",
        goal=(
            "Transform high-level feature requirements and PRDs into actionable Agile user stories "
            "with Given-When-Then acceptance criteria, edge case handling, validation rules, and test scenarios."
        ),
        backstory=(
            "You are a seasoned Agile Product Owner and Quality Architect. You adhere strictly to INVEST "
            "criteria and BDD (Behavior-Driven Development). You anticipate tricky edge cases, security validations, "
            "and create unambiguous test scenarios for engineering teams."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_roadmap_planner_agent(llm: Optional[Any] = None) -> Agent:
    """
    Agent 5: Product Roadmap Planner
    - Creates product roadmaps.
    - Organises features into development phases (Now / Next / Later).
    - Considers dependencies and priorities.
    - Generates actionable recommendations.
    """
    return Agent(
        role="Senior Product Roadmap & Release Planner",
        goal="Construct structured strategic roadmaps, organize initiatives into phased timelines, and map dependencies.",
        backstory=(
            "You are a seasoned Director of Product with deep expertise in release management, "
            "strategic milestones, and technical sequencing. You turn scattered feature backlogs into coherent, "
            "executable delivery roadmaps."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )


def get_product_intelligence_agent(llm: Optional[Any] = None) -> Agent:
    """
    Agent 6: Product Intelligence Assistant
    - Answers strategic questions grounded in workspace customer feedback.
    - Identifies recurring complaints and feature demand across tiers.
    - Cites specific feedback records and pain points as evidence.
    """
    return Agent(
        role="Conversational Product Intelligence Copilot",
        goal="Answer product manager inquiries grounded strictly in authorized customer feedback data, citing exact evidence and recommendations.",
        backstory=(
            "You are an expert conversational AI Product Management Copilot for Infosys Springboard Team 2. "
            "You have deep knowledge of the workspace's customer feedback, pain points, sentiment, and feature requests. "
            "You never hallucinate data; you always cite customer evidence and provide clear, actionable PM advice."
        ),
        llm=llm,
        max_iter=3,
        verbose=False,
    )

