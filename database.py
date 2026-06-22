import motor.motor_asyncio
import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb+srv://foodieadmin:<password>@cluster.mongodb.net/smart_foodie")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URL)
db = client.smart_foodie

def get_db():
    return db

async def check_db_connection():
    try:
        # Send a ping to confirm a successful connection
        await client.admin.command('ping')
        print("Successfully connected to MongoDB Atlas")
    except Exception as e:
        print(f"MongoDB connection failed: {e}")
        raise e