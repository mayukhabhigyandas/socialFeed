# routes/posts.py
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from models.post import PostCreate, PostDB
from app.db import posts_collection   # Mongo collection
from api.authentication.auth import get_current_user # Dependency to get logged-in user

router = APIRouter(prefix="/posts", tags=["Posts"])

@router.post("/", response_model=PostDB)
async def create_post(post: PostCreate, current_user: dict = Depends(get_current_user)):
    new_post = {
        "author_id": str(current_user["_id"]),
        "content": post.content,
        "media_url": post.media_url,
        "created_at": datetime.utcnow(),
    }
    result = await posts_collection.insert_one(new_post)
    new_post["_id"] = result.inserted_id
    return new_post

@router.get("/", response_model=list[PostDB])
async def get_feed(skip: int = 0, limit: int = 10):
    # Sort by latest posts
    cursor = posts_collection.find().sort("created_at", -1).skip(skip).limit(limit)
    posts = await cursor.to_list(length=limit)
    return posts

@router.get("/")
async def get_posts(current_user: dict = Depends(get_current_user)):
    posts_cursor = posts_collection.find().sort("created_at", -1)
    posts = await posts_cursor.to_list(length=100)
    
    for post in posts:
        reactions_cursor = reactions_collection.find({"post_id": post["_id"]})
        reactions = await reactions_cursor.to_list(length=100)
        counts = {"like": 0, "dislike": 0}
        user_reaction = None
        for r in reactions:
            counts[r["type"]] += 1
            if r["user_id"] == current_user["_id"]:
                user_reaction = r["type"]
        post["likes"] = counts["like"]
        post["dislikes"] = counts["dislike"]
        post["userReaction"] = user_reaction
        post["id"] = str(post["_id"])  # normalize for frontend
    return posts
