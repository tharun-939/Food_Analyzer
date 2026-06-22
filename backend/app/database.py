from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

client: AsyncIOMotorClient | None = None
db = None


def get_db():
    """Returns the database instance. MongoDB creates it lazily on the first write."""
    if client is None:
        raise RuntimeError("Database client is not initialized. Call connect_to_mongo first.")
    return client[settings.DB_NAME]


async def connect_to_mongo():
    global client, db
    if client:
        return

    try:
        client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=10000,
            connectTimeoutMS=10000,
            socketTimeoutMS=20000,
        )
        await client.admin.command("ping")
        db = client[settings.DB_NAME]
        print(f"✅ Successfully connected to MongoDB Atlas. Target Database: '{settings.DB_NAME}'")
    except Exception as e:
        if client is not None:
            client.close()
            client = None
            db = None
        print(f"❌ MongoDB connection failed: {e}")
        print("Tip: Check your Atlas Network Access, username/password, and whether the cluster is reachable from this machine.")
        raise RuntimeError(f"MongoDB connection failed: {e}") from e


async def close_mongo():
    global client, db
    if client:
        client.close()
        client = None
        db = None
        print("MongoDB connection closed")
