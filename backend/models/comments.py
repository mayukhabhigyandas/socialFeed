# models/comment.py
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from models.profile import PyObjectId
from bson import ObjectId

class CommentBase(BaseModel):
    text: str

class CommentCreate(CommentBase):
    pass

class CommentDB(CommentBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    post_id: PyObjectId = Field(...)
    author_id: PyObjectId = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, PyObjectId: str}
