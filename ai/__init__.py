"""
AI Module - AI Product Manager Copilot
======================================
Autonomous Multi-Agent System using CrewAI + GroqCloud via LiteLLM.

Exposed Agents:
  - Customer Feedback Analyst
  - Sentiment Analysis Agent
  - Feature Prioritisation Agent
  - PRD Generator Agent
  - Product Roadmap Planner

Exposed Workflows:
  - classify_feedback_crew
  - prioritize_features_crew
  - generate_prd_crew
  - generate_roadmap_crew
  - get_ai_status
"""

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
from ai.crews import (
    classify_feedback_crew,
    prioritize_features_crew,
    synthesize_feature_with_rice_crew,
    generate_prd_crew,
    generate_structured_prd_crew,
    generate_user_stories_crew,
    evaluate_features_batch_crew,
    generate_roadmap_crew,
    generate_milestone_recommendations_crew,
    generate_executive_strategy_report_crew,
    ask_copilot_assistant,
    run_multi_agent_pipeline,
    get_ai_status,
)

__all__ = [
    "get_ai_llm",
    "execute_with_retry",
    "get_feedback_analyst_agent",
    "get_sentiment_analysis_agent",
    "get_feature_prioritization_agent",
    "get_prd_generator_agent",
    "get_user_story_agent",
    "get_roadmap_planner_agent",
    "get_product_intelligence_agent",
    "classify_feedback_crew",
    "prioritize_features_crew",
    "synthesize_feature_with_rice_crew",
    "generate_prd_crew",
    "generate_structured_prd_crew",
    "generate_user_stories_crew",
    "evaluate_features_batch_crew",
    "generate_roadmap_crew",
    "generate_milestone_recommendations_crew",
    "generate_executive_strategy_report_crew",
    "ask_copilot_assistant",
    "run_multi_agent_pipeline",
    "get_ai_status",
]

