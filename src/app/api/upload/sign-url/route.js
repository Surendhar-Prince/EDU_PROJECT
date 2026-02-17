import { NextResponse } from "next/server"
import { getUploadUrl } from "@/lib/storage"
import { auth } from "@/lib/auth"
import { nanoid } from "nanoid"

export async function POST(req) {
    const session = await auth()
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { filename, contentType } = await req.json()
        const ext = filename.split(".").pop()
        const key = `submissions/${session.user.id}/${nanoid()}.${ext}`

        // getUploadUrl returns object { uploadUrl, fileUrl }
        const { uploadUrl, fileUrl } = await getUploadUrl(key, contentType)

        return NextResponse.json({ uploadUrl, fileUrl })
    } catch (error) {
        console.error("Upload signature error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
