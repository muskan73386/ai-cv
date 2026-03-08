import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, FileText, Clock, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { DeleteResumeButton } from "./delete-button";

export default async function DashboardPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/login");

    const { data: resumes } = await supabase
        .from("resumes")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">My Resumes</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Create and manage your AI-powered resumes
                    </p>
                </div>
                <Link
                    href="/dashboard/resume/new"
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all"
                >
                    <Plus className="w-4 h-4" />
                    New Resume
                </Link>
            </div>

            {/* Resume Grid */}
            {resumes && resumes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {resumes.map((resume) => (
                        <div
                            key={resume.id}
                            className="group relative rounded-2xl border border-border bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300 overflow-hidden"
                        >
                            <Link
                                href={`/dashboard/resume/${resume.id}`}
                                className="block p-6"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <FileText className="w-5 h-5 text-primary" />
                                    </div>
                                </div>

                                <h3 className="text-base font-semibold mb-1 group-hover:text-primary transition-colors">
                                    {resume.title || "Untitled Resume"}
                                </h3>

                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
                                    <Clock className="w-3 h-3" />
                                    <span>
                                        Updated{" "}
                                        {new Date(resume.updated_at).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                        })}
                                    </span>
                                </div>
                            </Link>

                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <DeleteResumeButton resumeId={resume.id} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20">
                    <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No resumes yet</h3>
                    <p className="text-muted-foreground text-sm mb-6">
                        Create your first AI-powered resume to get started.
                    </p>
                    <Link
                        href="/dashboard/resume/new"
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Create Resume
                    </Link>
                </div>
            )}
        </div>
    );
}
