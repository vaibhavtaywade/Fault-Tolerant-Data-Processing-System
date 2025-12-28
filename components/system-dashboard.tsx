"use client"

import { useSystemSimulation } from "@/hooks/use-system-simulation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Activity, Database, AlertCircle, RefreshCcw, Terminal, Play, Square } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export function SystemDashboard() {
  const { logs, stats, isRunning, setIsRunning } = useSystemSimulation()

  const chartData = [
    { name: "12h ago", produced: 400, consumed: 240 },
    { name: "9h ago", produced: 300, consumed: 139 },
    { name: "6h ago", produced: 200, consumed: 980 },
    { name: "3h ago", produced: 278, consumed: 390 },
    { name: "Now", produced: stats.produced, consumed: stats.consumed },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border p-4 flex justify-between items-center bg-background/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Activity className="text-primary w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tight">System Observability</h1>
          <Badge variant="outline" className="ml-2 border-primary/20 text-primary">
            v1.0.4-stable
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={isRunning ? "destructive" : "default"}
            onClick={() => setIsRunning(!isRunning)}
            className="gap-2"
          >
            {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? "Stop Simulation" : "Start Simulation"}
          </Button>
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
            <span className="text-xs font-bold">JD</span>
          </div>
        </div>
      </header>

      <main className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar - Navigation/Status */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-card/50 border-border shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                Status Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Operational State</span>
                <Badge
                  variant={isRunning ? "default" : "secondary"}
                  className={isRunning ? "bg-green-500/10 text-green-500 hover:bg-green-500/20" : ""}
                >
                  {isRunning ? "Active" : "Standby"}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs mb-1">
                  <span>Queue Capacity</span>
                  <span>{((stats.queueSize / 100) * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-500"
                    style={{ width: `${Math.min((stats.queueSize / 10) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                Real-time Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-2xl font-bold">{stats.produced}</p>
                <p className="text-[10px] text-muted-foreground">PRODUCED</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold">{stats.consumed}</p>
                <p className="text-[10px] text-muted-foreground">CONSUMED</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-destructive">{stats.failed}</p>
                <p className="text-[10px] text-muted-foreground">FAILURES</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-blue-500">{stats.retried}</p>
                <p className="text-[10px] text-muted-foreground">RETRIES</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center - Visualizations */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card border-border overflow-hidden group">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Database className="w-4 h-4 text-primary" />
                  Data Throughput
                </CardTitle>
                <RefreshCcw className="w-4 h-4 text-muted-foreground animate-spin-slow opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardHeader>
              <CardContent className="pt-6 h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f1f1f" />
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#111", border: "1px solid #333" }}
                      itemStyle={{ fontSize: "12px" }}
                    />
                    <Line type="monotone" dataKey="produced" stroke="#fff" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="consumed" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-destructive" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-center h-[140px] relative">
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                    <div className="w-32 h-32 border-4 border-primary rounded-full animate-pulse" />
                  </div>
                  <div className="text-center z-10">
                    <p className="text-4xl font-black text-primary">99.9%</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Uptime SLA</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Console / Logs */}
          <Card className="bg-black border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Terminal className="w-4 h-4 text-green-500" />
                Live Processing Logs
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono opacity-50">
                STDOUT
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px] w-full p-4 font-mono text-xs">
                {logs.length === 0 ? (
                  <p className="text-muted-foreground italic">System idle. Start simulation to see activity...</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="mb-2 flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                      <span className="text-muted-foreground shrink-0">[{log.timestamp}]</span>
                      <span
                        className={`font-bold shrink-0 ${
                          log.source === "PRODUCER"
                            ? "text-blue-400"
                            : log.source === "CONSUMER"
                              ? "text-purple-400"
                              : "text-yellow-400"
                        }`}
                      >
                        {log.source}:
                      </span>
                      <span className="flex-1">{log.message}</span>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] px-1 py-0 h-4 border-none ${
                          log.status === "SUCCESS"
                            ? "bg-green-500/10 text-green-500"
                            : log.status === "FAILURE"
                              ? "bg-destructive/10 text-destructive"
                              : log.status === "RETRY"
                                ? "bg-blue-500/10 text-blue-500"
                                : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {log.status}
                      </Badge>
                    </div>
                  ))
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
