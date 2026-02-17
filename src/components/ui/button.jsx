import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"
// import { cva } from "class-variance-authority" // Removing CVA dependency if possible, but keeping logic
import "@/styles/components/Button.css"

// Mapping variants to CSS classes
const getButtonClasses = ({ variant = "default", size = "default", className = "" }) => {
    const baseClass = "btn"

    const variantClass = {
        default: "btn--default",
        destructive: "btn--destructive",
        success: "btn--success",
        outline: "btn--outline",
        secondary: "btn--secondary",
        ghost: "btn--ghost",
        link: "btn--link",
    }[variant] || "btn--default"

    const sizeClass = {
        default: "btn--default-size",
        sm: "btn--sm",
        lg: "btn--lg",
        icon: "btn--icon",
    }[size] || "btn--default-size"

    return cn(baseClass, variantClass, sizeClass, className)
}

const Button = React.forwardRef(
    ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"
        return (
            <Comp
                className={getButtonClasses({ variant, size, className })}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
