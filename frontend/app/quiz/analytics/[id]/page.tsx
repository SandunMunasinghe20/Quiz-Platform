"use client";

import {useEffect, useMemo, useState} from "react";
import {useParams, useRouter} from "next/navigation";
import {toast} from "sonner";
import {Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,} from "recharts";
import Navbar from "@/app/components/navbar";
import StatCard from "@/app/components/stat-card/stat-card";

export interface QuizMark {
    email: string;
    maxScore: number;
    userId: number;
}

interface ScoreFrequencyPoint {
    score: number;
    frequency: number;
    emails: string[];
}

function CustomTooltip({active, payload}: any) {
    if (active && payload && payload.length) {
        const data: ScoreFrequencyPoint = payload[0].payload;
        return (
            <div
                className="bg-white/95 backdrop-blur-md border border-blue-100 p-3.5 rounded-2xl shadow-xl shadow-blue-500/10 text-xs min-w-[220px]">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Score</span>
                    <span className="text-sm font-bold text-slate-900">{data.score}%</span>
                </div>
                <div className="flex items-center justify-between py-2">
                    <span className="text-slate-500 font-medium">Students</span>
                    <span className="text-sm font-bold text-blue-600">{data.frequency}</span>
                </div>
                {data.emails.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                        <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                            Student Emails:
                        </span>
                        <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                            {data.emails.map((email, idx) => (
                                <span
                                    key={idx}
                                    className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg text-[11px] border border-blue-100"
                                >
                                    {email}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }
    return null;
}

export default function ViewQuizAnalyticsPage() {
    const params = useParams();
    const router = useRouter();
    const quizId = params?.id;

    const [marks, setMarks] = useState<QuizMark[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        if (!quizId) return;

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Please log in to view analytics.");
            router.push("/login");
            return;
        }

        const fetchQuizMarks = async () => {
            setLoading(true);
            try {
                const backendUrl =
                    process.env.NEXT_PUBLIC_BACKEND_URL;
                const response = await fetch(
                    `${backendUrl}/api/quiz/view-student-marks/${quizId}`,
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                if (!response.ok) {
                    if (response.status === 401) {
                        toast.error("Session expired. Please login again.");
                        router.push("/login");
                        return;
                    }
                    const text = await response.text();
                    toast.error(text || "Failed to fetch marks");
                    return;
                }

                const data: QuizMark[] = await response.json();
                setMarks(data);
                console.log(data);
            } catch (err) {
                console.error(err);
                toast.error("Network error fetching quiz data.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuizMarks();
    }, [quizId, router]);

    const {chartData, stats} = useMemo(() => {
        if (marks.length === 0) {
            return {
                chartData: [],
                stats: {total: 0, average: 0, max: 0, passRate: 0},
            };
        }

        // Map score -> array of emails
        const scoreMap = new Map<number, string[]>();
        marks.forEach(({maxScore, email}) => {
            if (!scoreMap.has(maxScore)) scoreMap.set(maxScore, []);
            if (email) {
                scoreMap.get(maxScore)!.push(email);
            }
        });

        const allTicks = new Set<number>([0, 20, 40, 60, 80, 100]);
        marks.forEach((m) => allTicks.add(m.maxScore));

        const sortedScores = Array.from(allTicks).sort((a, b) => a - b);
        const data: ScoreFrequencyPoint[] = sortedScores.map((score) => ({
            score,
            frequency: scoreMap.get(score)?.length || 0,
            emails: scoreMap.get(score) || [],
        }));

        const totalStudents = marks.length;
        const sum = marks.reduce((acc, m) => acc + m.maxScore, 0);
        const avg = totalStudents > 0 ? (sum / totalStudents).toFixed(1) : "0";
        const highest = Math.max(...marks.map((m) => m.maxScore), 0);
        const passingCount = marks.filter((m) => m.maxScore >= 50).length;
        const passRate = Math.round((passingCount / totalStudents) * 100);

        return {
            chartData: data,
            stats: {
                total: totalStudents,
                average: avg,
                max: highest,
                passRate,
            },
        };
    }, [marks]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center text-slate-500 text-sm">
                <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"/>
                    <span className="font-medium text-slate-600">Loading analytics...</span>
                </div>
            </div>
        );
    }

    return (
        <div><Navbar/>
            <div className="min-h-screen bg-[#f8fafc] text-slate-900 p-6 md:p-10 font-sans">
                <div className="max-w-full mx-auto space-y-7">

                    <div
                        className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                        <div className="flex items-center gap-4">
                            <div
                                className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25 shrink-0">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-6 h-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                    Quiz Analytics
                                </h1>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    Score frequency & student performance breakdown for Quiz #{quizId}
                                </p>
                            </div>
                        </div>

                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                        <StatCard title={"Total Students"} value={`${stats.total}`}/>
                        <StatCard title={"Average Score"} value={`${stats.average}`}/>
                        <StatCard title={"Highest Score"} value={`${stats.max}%`}/>

                    </div>

                    <div
                        className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/40">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Score Frequency Distribution
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Number of students scoring across mark ranges
                                </p>
                            </div>
                            <span
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600"/>
              Frequency Curve
            </span>
                        </div>

                        <div className="w-full h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={chartData}
                                    margin={{top: 20, right: 20, left: -20, bottom: 10}}
                                >
                                    <defs>
                                        <linearGradient id="primaryBlueGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22}/>
                                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0}/>
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#f1f5f9"
                                    />

                                    <XAxis
                                        dataKey="score"
                                        tickLine={false}
                                        axisLine={{stroke: "#e2e8f0"}}
                                        tick={{fill: "#64748b", fontSize: 12}}
                                        domain={[0, 100]}
                                        type="number"
                                        ticks={[0, 20, 40, 60, 80, 100]}
                                        unit="%"
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{fill: "#94a3b8", fontSize: 12}}
                                    />

                                    <Tooltip content={<CustomTooltip/>}/>

                                    <Area
                                        type="monotone"
                                        dataKey="frequency"
                                        stroke="#2563eb"
                                        strokeWidth={2.5}
                                        fillOpacity={1}
                                        fill="url(#primaryBlueGrad)"
                                        dot={{r: 4.5, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2}}
                                        activeDot={{
                                            r: 7,
                                            fill: "#2563eb",
                                            stroke: "#bfdbfe",
                                            strokeWidth: 3,
                                        }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div
                        className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/40">
                        <div className="p-6 border-b border-slate-100">
                            <h2 className="text-base font-bold text-slate-900">Score Breakdown</h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Identified marks and user lists
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead
                                    className="bg-[#f8fafc] text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                                <tr>
                                    <th className="py-3.5 px-6">Score</th>
                                    <th className="py-3.5 px-6">Students</th>
                                    <th className="py-3.5 px-6">Student Emails</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                {chartData
                                    .filter((item) => item.frequency > 0)
                                    .map((item) => (
                                        <tr
                                            key={item.score}
                                            className="hover:bg-blue-50/40 transition-colors"
                                        >
                                            <td className="py-3.5 px-6 font-bold text-blue-600">
                                                {item.score}%
                                            </td>
                                            <td className="py-3.5 px-6 text-slate-700 font-medium">
                                                {item.frequency} student{item.frequency > 1 ? "s" : ""}
                                            </td>
                                            <td className="py-3.5 px-6">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {item.emails.map((email, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="bg-blue-50/70 border border-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-lg"
                                                        >
                                    {email}
                                </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}