from typing import List, Optional, Literal
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Path, Query
from app.core.database import get_database, is_connected

router = APIRouter(prefix="/proposals", tags=["Customer Feature Proposals"])

class FeatureProposalModel(BaseModel):
    id: str = Field(..., description="Proposal ID e.g. PROP-101")
    title: str = Field(..., description="Feature proposal title")
    description: str = Field(..., description="Detailed description")
    category: str = Field(default="Feature Request", description="Category")
    votes: int = Field(default=1, description="Upvotes count")
    hasVoted: bool = Field(default=False, description="Whether current user voted")
    status: Literal["Under Review", "Planned", "In Development", "Shipped"] = "Under Review"
    author: str = Field(default="Customer User", description="Author name and tier")
    date: str = Field(default="Just now", description="Submission date display")
    workspace_id: str = Field(default="default_ws", description="Workspace tenant identifier")

INITIAL_PROPOSALS: List[dict] = []

@router.get("", response_model=List[FeatureProposalModel], summary="List all customer feature proposals from MongoDB Atlas")
async def list_proposals(workspace_id: str = Query(default="default_ws")):
    if is_connected():
        db = get_database()
        if db is not None:
            col = db["proposals"]
            cursor = col.find({"workspace_id": workspace_id}, {"_id": 0}).sort("votes", -1)
            docs = await cursor.to_list(length=100)
            return docs or []

    return []

@router.post("", response_model=FeatureProposalModel, summary="Create a new feature proposal in MongoDB Atlas")
async def create_proposal(proposal: FeatureProposalModel):
    item = proposal.model_dump()
    if is_connected():
        db = get_database()
        if db is not None:
            col = db["proposals"]
            await col.update_one(
                {"id": item["id"], "workspace_id": item["workspace_id"]},
                {"$set": item},
                upsert=True
            )
    return proposal

class VotePayload(BaseModel):
    hasVoted: bool

@router.post("/{proposal_id}/vote", summary="Upvote or remove vote in MongoDB Atlas")
async def vote_proposal(
    proposal_id: str = Path(...),
    payload: VotePayload = ...,
    workspace_id: str = Query(default="default_ws")
):
    delta = 1 if payload.hasVoted else -1
    if is_connected():
        db = get_database()
        if db is not None:
            col = db["proposals"]
            res = await col.find_one_and_update(
                {"id": proposal_id, "workspace_id": workspace_id},
                {"$inc": {"votes": delta}, "$set": {"hasVoted": payload.hasVoted}},
                return_document=True
            )
            if res:
                return {"success": True, "votes": res.get("votes"), "hasVoted": payload.hasVoted}

    return {"success": True, "delta": delta, "hasVoted": payload.hasVoted}
