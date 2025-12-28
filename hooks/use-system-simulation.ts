"use client"

import { useState, useEffect, useCallback } from "react"

export interface LogEntry {
  id: string
  timestamp: string
  source: "PRODUCER" | "CONSUMER" | "SYSTEM"
  message: string
  status: "SUCCESS" | "FAILURE" | "RETRY" | "INFO"
}

export interface SystemStats {
  produced: number
  consumed: number
  failed: number
  retried: number
  queueSize: number
}

export function useSystemSimulation() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [stats, setStats] = useState<SystemStats>({
    produced: 0,
    consumed: 0,
    failed: 0,
    retried: 0,
    queueSize: 0,
  })
  const [isRunning, setIsRunning] = useState(false)

  const addLog = useCallback((source: LogEntry["source"], message: string, status: LogEntry["status"]) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      source,
      message,
      status,
    }
    setLogs((prev) => [newLog, ...prev].slice(0, 100))
  }, [])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      const isProducerAction = Math.random() > 0.4

      if (isProducerAction) {
        // Produce Data
        setStats((prev) => ({ ...prev, produced: prev.produced + 1, queueSize: prev.queueSize + 1 }))
        addLog("PRODUCER", "Successfully produced data batch", "SUCCESS")
      } else {
        // Consume Data (with failure simulation)
        setStats((prev) => {
          if (prev.queueSize <= 0) return prev

          const failureChance = Math.random()
          if (failureChance < 0.15) {
            // 15% failure rate
            addLog("CONSUMER", "Critical processing failure detected", "FAILURE")
            addLog("SYSTEM", "Initiating fault-tolerant retry mechanism", "RETRY")
            return { ...prev, failed: prev.failed + 1, retried: prev.retried + 1 }
          }

          addLog("CONSUMER", "Data processed successfully", "SUCCESS")
          return { ...prev, consumed: prev.consumed + 1, queueSize: prev.queueSize - 1 }
        })
      }
    }, 1500)

    return () => clearInterval(interval)
  }, [isRunning, addLog])

  return { logs, stats, isRunning, setIsRunning }
}
