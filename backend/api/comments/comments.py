# routes/comments.py
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from app.db import comments_collection, posts_collection
from models.comments import CommentCreate, CommentDB
from api.authentication.auth import get_current_user

router = APIRouter(prefix="/comments", tags=["Comments"])

@router.post("/{post_id}", response_model=CommentDB)
async def add_comment(post_id: str, comment: CommentCreate, current_user: dict = Depends(get_current_user)):
    # verify post exists
    post = await posts_collection.find_one({"_id": ObjectId(post_id)})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    new_comment = {
        "post_id": ObjectId(post_id),
        "author_id": current_user["_id"],
        "text": comment.text,
        "created_at": datetime.utcnow(),
    }
    result = await comments_collection.insert_one(new_comment)
    new_comment["_id"] = result.inserted_id
    return new_comment


@router.get("/{post_id}", response_model=list[CommentDB])
async def get_comments(post_id: str, skip: int = 0, limit: int = 10):
    cursor = comments_collection.find({"post_id": ObjectId(post_id)}).sort("created_at", -1).skip(skip).limit(limit)
    comments = await cursor.to_list(length=limit)
    return comments
