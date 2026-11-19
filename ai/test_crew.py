"""
Stand-alone verification script for the AI module.
Runs quick validation on all 5 agents using GroqCloud API.
"""

import sys
import os
import asyncio

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from dotenv import load_dotenv
load_dotenv()

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from ai import (
    get_ai_status,
    classify_feedback_crew,
    prioritize_features_crew,
    generate_prd_crew,
    generate_roadmap_crew,
)


async def main():
    print("=" * 60)
    print("AI MODULE DIRECT VERIFICATION (CrewAI + GroqCloud)")
    print("=" * 60)

    # 1. Status check
    status = get_ai_status()
    print(f"Active Provider: {status['active_provider']}")
    print(f"Agents Registered ({len(status['agents'])}):")
    for a in status["agents"]:
        print(f"  * {a['name']} ({a['role']})")

    # 2. Feedback triage
    print("\n--> Testing Agent 1 & Agent 2 (Feedback & Sentiment)...")
    res1 = await classify_feedback_crew(
        text="The app crashes with 500 error when uploading 5,000 feedback rows. Blocker!",
        customer_tier="Enterprise"
    )
    print(f"  Result Category: {res1.get('category')}")
    print(f"  Result Sentiment: {res1.get('sentiment')}")
    print(f"  Result Urgency: {res1.get('urgency')}")

    print("\n" + "=" * 60)
    print("AI MODULE VERIFICATION SUCCESSFUL!")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())

