import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pymongo.errors import OperationFailure
import os

async def test_mongo_connection():
    # Load environment variables from .env
    load_dotenv()
    
    uri = os.getenv("MONGODB_URL")
    db_name = os.getenv("DB_NAME", "smart_foodie")
    
    print(f"Attempting to connect to: {uri}")
    
    client = AsyncIOMotorClient(uri)
    try:
        # The ping command is cheap and does not require auth.
        # We use it to see if the server is reachable.
        await client.admin.command('ping')
        print("✅ Connection: Successfully reached MongoDB Atlas!")
        
        db = client[db_name]
        # Attempting to list collections verifies read/write permissions on the specific DB
        await db.list_collection_names()
        print(f"✅ Permissions: 'foodieadmin' has access to the '{db_name}' database.")
        
    except OperationFailure as e:
        print(f"❌ Permissions Error: Connection succeeded, but 'foodieadmin' lacks permissions on '{db_name}'.")
        print(f"Details: {e}")
    except Exception as e:
        print(f"❌ Error: Connection failed. Details: {e}")
        print("\nTroubleshooting Tips:")
        print("1. Ensure your IP (45.249.76.242) is added to MongoDB Atlas -> Network Access.")
        print("2. Verify that the user 'foodieadmin' has access to the 'smart_foodie' database.")
        print("3. Ensure 'dnspython' is installed: pip install dnspython")

if __name__ == "__main__":
    asyncio.run(test_mongo_connection())