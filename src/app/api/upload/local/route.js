import { NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { auth } from "@/lib/auth"

export async function POST(req) {
    // Only allow in development
    if (process.env.NODE_ENV !== "development") {
        return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const session = await auth()
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const formData = await req.formData()
        const file = formData.get("file")
        const key = new URL(req.url).searchParams.get("key")

        if (!file || !key) {
            return NextResponse.json({ error: "Missing file or key" }, { status: 400 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const publicDir = path.join(process.cwd(), "public")

        // Ensure nested directories exist (e.g., submissions/userId/...)
        const fullPath = path.join(publicDir, "uploads", key)
        await mkdir(path.dirname(fullPath), { recursive: true })

        await writeFile(fullPath, buffer)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Local upload error:", error)
        return NextResponse.json({ error: "Upload failed" }, { status: 500 })
    }
}
