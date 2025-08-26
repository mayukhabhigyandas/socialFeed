# db.py
from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional
from config import MONGO_URI


# Connect to MongoDB
client = AsyncIOMotorClient(MONGO_URI)
db = client.get_database("databaseforsocial")

# Get a reference to the profiles collection
profiles_collection = db.profiles
posts_collection = db.posts
comments_collection = db.comments
reactions_collection = db.reactions