"use client"

import Editor, { useMonaco } from "@monaco-editor/react"
import { useEffect, useState } from "react"

interface CodeEditorProps {
    initialValue?: string
    language?: string
    onChange?: (value: string | undefined) => void
    readOnly?: boolean
}

export function CodeEditor({ initialValue = "", language = "python", onChange, readOnly = false }: CodeEditorProps) {
    const monaco = useMonaco()
    const [value, setValue] = useState(initialValue)

    // useEffect(() => {
    //     if (monaco) {
    //         // monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions(...)
    //     }
    // }, [monaco])

    return (
        <div className="h-full min-h-[400px] w-full border border-[var(--border)] rounded-lg overflow-hidden bg-[#1e1e1e]">
            <Editor
                height="100%"
                defaultLanguage={language}
                defaultValue={initialValue}
                theme="vs-dark"
                onChange={(val) => {
                    setValue(val || "")
                    onChange?.(val)
                }}
                options={{
                    readOnly,
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'Geist Mono', monospace",
                    padding: { top: 16 },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                }}
            />
        </div>
    )
}
