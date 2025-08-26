# routes/reactions.py
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from typing import Optional
from app.db import reactions_collection, posts_collection
from models.reactiondb import ReactionCreate, ReactionDB
from api.authentication.auth import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/reactions", tags=["Reactions"])

# Response model for post with reactions summary
class PostWithReactions(BaseModel):
    id: str
    title: str
    content: str
    likes: int = 0
    dislikes: int = 0
    userReaction: Optional[str] = None

@router.post("/{post_id}", response_model=PostWithReactions)
async def react_to_post(
    post_id: str,
    reaction: ReactionCreate,
    current_user: dict = Depends(get_current_user)
):
    # 1️⃣ Verify post exists
    post = await posts_collection.find_one({"_id": ObjectId(post_id)})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # 2️⃣ Check if user already reacted → update
    existing = await reactions_collection.find_one({
        "post_id": ObjectId(post_id),
        "user_id": current_user["_id"]
    })

    if existing:
        await reactions_collection.update_one(
            {"_id": existing["_id"]},
            {"$set": {"type": reaction.type, "created_at": datetime.utcnow()}}
        )
    else:
        new_reaction = {
            "post_id": ObjectId(post_id),
            "user_id": current_user["_id"],
            "type": reaction.type,
            "created_at": datetime.utcnow()
        }
        await reactions_collection.insert_one(new_reaction)

    # 3️⃣ Count likes and dislikes
    likes_count = await reactions_collection.count_documents({
        "post_id": ObjectId(post_id),
        "type": "like"
    })
    dislikes_count = await reactions_collection.count_documents({
        "post_id": ObjectId(post_id),
        "type": "dislike"
    })

    # 4️⃣ Prepare response
    response = PostWithReactions(
        id=str(post["_id"]),
        title=post.get("title", ""),
        content=post.get("content", ""),
        likes=likes_count,
        dislikes=dislikes_count,
        userReaction=reaction.type
    )
    return response

@router.get("/{post_id}", response_model=list[ReactionDB])
async def get_reactions(post_id: str):
    cursor = reactions_collection.find({"post_id": ObjectId(post_id)})
    reactions = await cursor.to_list(length=100)
    return [ReactionDB(**r) for r in reactions]
