"use client"

import { ArrowDown, ArrowUp, Minus } from "lucide-react"
import { motion } from "framer-motion"
import "@/styles/components/MetricCard.css"

export function MetricCard({ label, value, trend, icon, className = "" }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`metric-card ${className}`}
        >
            <div className="metric-card__content">
                <div className="metric-card__header">
                    <span className="metric-card__label">{label}</span>
                    {icon && (
                        <div className="metric-card__icon">
                            {icon}
                        </div>
                    )}
                </div>

                <div className="metric-card__body">
                    <span className="metric-card__value">
                        {value}
                    </span>

                    {trend && (
                        <div
                            className={`metric-card__trend ${trend.isPositive
                                    ? "metric-card__trend--positive"
                                    : trend.value === 0
                                        ? "metric-card__trend--neutral"
                                        : "metric-card__trend--negative"
                                }`}
                        >
                            {trend.value > 0 ? (
                                <ArrowUp className="metric-card__trend-icon" />
                            ) : trend.value < 0 ? (
                                <ArrowDown className="metric-card__trend-icon" />
                            ) : (
                                <Minus className="metric-card__trend-icon" />
                            )}
                            <span>{Math.abs(trend.value)}%</span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
