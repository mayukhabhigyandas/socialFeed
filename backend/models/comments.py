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
    id: PyObjectId = Field(alias="_id")  # No default_factory, since existing comments have _id
    post_id: PyObjectId
    author_id: Optional[PyObjectId] = None  # Make author_id optional
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True  # Fixed typo: was populate_by_name
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
