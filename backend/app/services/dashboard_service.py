from ..database import db
from bson.objectid import ObjectId


async def overview(user_id: str, recent_limit: int = 5):
    pipeline_total = [{"$match": {"user_id": ObjectId(user_id)}}, {"$count": "total"}]
    total = list((await db.food_analysis.aggregate(pipeline_total)).clone())
    total_count = total[0]["total"] if total else 0

    pipeline_avg = [
        {"$match": {"user_id": ObjectId(user_id)}},
        {"$group": {"_id": None, "avgCalories": {"$avg": "$calories"}}},
    ]
    avg_res = list((await db.food_analysis.aggregate(pipeline_avg)).clone())
    avg_calories = avg_res[0]["avgCalories"] if avg_res else 0

    # healthy/unhealthy based on health_score threshold
    healthy_count = await db.food_analysis.count_documents({"user_id": ObjectId(user_id), "health_score": {"$gte": 70}})
    unhealthy_count = await db.food_analysis.count_documents({"user_id": ObjectId(user_id), "health_score": {"$lt": 70}})

    recent_cursor = db.food_analysis.find({"user_id": ObjectId(user_id)}).sort("created_at", -1).limit(recent_limit)
    recent = []
    async for d in recent_cursor:
        d["id"] = str(d["_id"])
        d["user_id"] = str(d["user_id"])
        recent.append(d)

    return {
        "total_analyses": total_count,
        "healthy_meals": healthy_count,
        "unhealthy_meals": unhealthy_count,
        "average_calories": avg_calories,
        "recent_analyses": recent,
    }
