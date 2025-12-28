"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, RefreshCcw, Send } from "lucide-react"

export default function SimpleDashboard() {
  const [source, setSource] = useState("client_A")
  const [amount, setAmount] = useState("1200")
  const [metric, setMetric] = useState("revenue")
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [data, setData] = useState<{ aggregates: any[]; recentEvents: any[] }>({ aggregates: [], recentEvents: [] })

  const fetchData = async () => {
    try {
      const res = await fetch("/api/events")
      const json = await res.json()
      setData(json)
    } catch (e) {
      console.error("[v0] Failed to fetch data", e)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          payload: { amount, metric, timestamp: new Date().toISOString() },
        }),
      })
      const result = await res.json()

      if (result.status === "SKIPPED") {
        setStatus({ message: "Duplicate event detected. Skipped processing.", type: "info" })
      } else if (result.status === "PROCESSED") {
        setStatus({ message: "Event processed successfully!", type: "success" })
        fetchData()
      } else {
        setStatus({ message: "Failed to process event.", type: "error" })
      }
    } catch (e) {
      setStatus({ message: "Network error occurred.", type: "error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Monitor</h1>
          <p className="text-muted-foreground">Fault-tolerant data ingestion with MongoDB</p>
        </div>
        <Button variant="outline" size="icon" onClick={fetchData}>
          <RefreshCcw className="h-4 w-4" />
        </Button>
      </header>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Submit Raw Event</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="source">Source ID</Label>
                <Input
                  id="source"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. client_A"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (Raw String)</Label>
                <Input id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 1200" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metric">Metric Name</Label>
                <Input
                  id="metric"
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  placeholder="e.g. revenue"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Process Event
              </Button>
            </form>

            {status && (
              <Alert className={`mt-4 ${status.type === "error" ? "border-destructive" : ""}`}>
                <AlertDescription>{status.message}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {data.aggregates.map((agg) => (
              <Card key={agg._id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase">{agg._id}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${agg.totalAmount.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">{agg.eventCount} total events</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Processed Events</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Processed At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentEvents.map((event) => (
                    <TableRow key={event._id}>
                      <TableCell className="font-medium">{event.client_id}</TableCell>
                      <TableCell>${event.amount}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                          {event.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {new Date(event.processed_at).toLocaleTimeString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  {data.recentEvents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No events processed yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
