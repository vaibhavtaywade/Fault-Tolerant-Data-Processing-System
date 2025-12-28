import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import crypto from "crypto"

export async function POST(req: Request) {
  try {
    const rawData = await req.json()
    const client = await clientPromise
    const db = client.db()

    // 1. Normalization Layer
    const normalized = {
      client_id: rawData.source || "unknown",
      metric: rawData.payload?.metric || "none",
      amount: Number.parseFloat(rawData.payload?.amount) || 0,
      timestamp: rawData.payload?.timestamp ? new Date(rawData.payload.timestamp) : new Date(),
      processed_at: new Date(),
    }

    // 2. Idempotency - generate fingerprint
    const fingerprint = crypto
      .createHash("md5")
      .update(
        JSON.stringify({
          source: rawData.source,
          payload: rawData.payload,
        }),
      )
      .digest("hex")

    // 3. Deduplication Check & Atomic Write
    const result = await db.collection("events").updateOne(
      { fingerprint },
      {
        $setOnInsert: {
          ...normalized,
          fingerprint,
          status: "PROCESSED",
        },
      },
      { upsert: true },
    )

    if (result.matchedCount > 0) {
      return NextResponse.json({ message: "Duplicate skipped", status: "SKIPPED" })
    }

    return NextResponse.json({ message: "Success", status: "PROCESSED" })
  } catch (error) {
    return NextResponse.json({ error: "Processing failed", status: "FAILED" }, { status: 500 })
  }
}

export async function GET() {
  const client = await clientPromise
  const db = client.db()

  const aggregates = await db
    .collection("events")
    .aggregate([
      { $match: { status: "PROCESSED" } },
      {
        $group: {
          _id: "$client_id",
          totalAmount: { $sum: "$amount" },
          eventCount: { $sum: 1 },
        },
      },
    ])
    .toArray()

  const events = await db.collection("events").find().sort({ processed_at: -1 }).limit(10).toArray()

  return NextResponse.json({ aggregates, recentEvents: events })
}
