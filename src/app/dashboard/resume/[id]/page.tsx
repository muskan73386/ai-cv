"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import { ResumeData, emptyResume } from "@/lib/types";
import {
    Save,
    Sparkles,
    Loader2,
    ArrowLeft,
    Plus,
    X,
    Eye,
    Edit3,
    Download,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ResumePreview from "./resume-preview";

export default function ResumeEditorPage() {
    const params = useParams();
    const router = useRouter();
    const supabase = createClient();
    const isNew = params.id === "new";

    const [resume, setResume] = useState<ResumeData>(emptyResume);
    const [saving, setSaving] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
    const [newSkill, setNewSkill] = useState("");
    const [resumeId, setResumeId] = useState<string | null>(
        isNew ? null : (params.id as string)
    );

    // Load existing resume
    useEffect(() => {
        if (!isNew && params.id) {
            loadResume(params.id as string);
        }
    }, [isNew, params.id]);

    const loadResume = async (id: string) => {
        const { data } = await supabase
            .from("resumes")
            .select("*")
            .eq("id", id)
            .single();

        if (data) {
            setResume({
                id: data.id,
                user_id: data.user_id,
                title: data.title,
                personal_info: data.content?.personal_info || emptyResume.personal_info,
                summary: data.content?.summary || "",
                experience: data.content?.experience || [],
                education: data.content?.education || [],
                skills: data.content?.skills || [],
                created_at: data.created_at,
                updated_at: data.updated_at,
            });
        }
    };

    const handleSave = async () => {
        setSaving(true);
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            router.push("/login");
            return;
        }

        const content = {
            personal_info: resume.personal_info,
            summary: resume.summary,
            experience: resume.experience,
            education: resume.education,
            skills: resume.skills,
        };

        if (resumeId) {
            // Update existing
            await supabase
                .from("resumes")
                .update({
                    title: resume.title,
                    content,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", resumeId);
        } else {
            // Create new
            const { data } = await supabase
                .from("resumes")
                .insert({
                    user_id: user.id,
                    title: resume.title || "Untitled Resume",
                    content,
                })
                .select()
                .single();

            if (data) {
                setResumeId(data.id);
                router.replace(`/dashboard/resume/${data.id}`);
            }
        }

        setSaving(false);
    };

    const handleAIGenerate = async (
        field: "summary" | "experience_description",
        index?: number
    ) => {
        setAiLoading(true);
        try {
            const response = await fetch("/api/ai/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    field,
                    resumeData: resume,
                    experienceIndex: index,
                }),
            });

            const data = await response.json();

            if (data.content) {
                if (field === "summary") {
                    setResume((prev) => ({ ...prev, summary: data.content }));
                } else if (field === "experience_description" && index !== undefined) {
                    setResume((prev) => {
                        const newExp = [...prev.experience];
                        newExp[index] = { ...newExp[index], description: data.content };
                        return { ...prev, experience: newExp };
                    });
                }
            }
        } catch (error) {
            console.error("AI generation failed:", error);
        }
        setAiLoading(false);
    };

    const addExperience = () => {
        setResume((prev) => ({
            ...prev,
            experience: [
                ...prev.experience,
                {
                    company: "",
                    position: "",
                    start_date: "",
                    end_date: "",
                    description: "",
                },
            ],
        }));
    };

    const removeExperience = (index: number) => {
        setResume((prev) => ({
            ...prev,
            experience: prev.experience.filter((_, i) => i !== index),
        }));
    };

    const addEducation = () => {
        setResume((prev) => ({
            ...prev,
            education: [
                ...prev.education,
                {
                    institution: "",
                    degree: "",
                    field: "",
                    start_date: "",
                    end_date: "",
                },
            ],
        }));
    };

    const removeEducation = (index: number) => {
        setResume((prev) => ({
            ...prev,
            education: prev.education.filter((_, i) => i !== index),
        }));
    };

    const addSkill = () => {
        if (newSkill.trim()) {
            setResume((prev) => ({
                ...prev,
                skills: [...prev.skills, newSkill.trim()],
            }));
            setNewSkill("");
        }
    };

    const removeSkill = (index: number) => {
        setResume((prev) => ({
            ...prev,
            skills: prev.skills.filter((_, i) => i !== index),
        }));
    };

    const handlePrint = () => {
        window.print();
    };

    const inputClass =
        "w-full px-3 py-2 rounded-lg bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-all";
    const labelClass = "block text-xs font-medium text-muted-foreground mb-1";

    return (
        <div className="no-print">
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href="/dashboard"
                        className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                    <input
                        type="text"
                        value={resume.title}
                        onChange={(e) =>
                            setResume((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Resume Title"
                        className="text-lg font-bold bg-transparent border-none outline-none focus:text-primary transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2">
                    {/* View toggle */}
                    <div className="flex rounded-xl border border-border overflow-hidden">
                        <button
                            onClick={() => setActiveTab("edit")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors ${activeTab === "edit"
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted/50"
                                }`}
                        >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                        </button>
                        <button
                            onClick={() => setActiveTab("preview")}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm transition-colors ${activeTab === "preview"
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-muted/50"
                                }`}
                        >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                        </button>
                    </div>

                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm border border-border rounded-xl hover:bg-muted/50 transition-colors"
                    >
                        <Download className="w-3.5 h-3.5" />
                        PDF
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                            <Save className="w-3.5 h-3.5" />
                        )}
                        Save
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === "edit" ? (
                    <motion.div
                        key="edit"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                    >
                        {/* Personal Info */}
                        <section className="rounded-2xl border border-border bg-card/50 p-6">
                            <h2 className="text-base font-semibold mb-4 gradient-text">
                                Personal Information
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Full Name</label>
                                    <input
                                        type="text"
                                        value={resume.personal_info.full_name}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    full_name: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="John Doe"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input
                                        type="email"
                                        value={resume.personal_info.email}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    email: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="john@example.com"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Phone</label>
                                    <input
                                        type="tel"
                                        value={resume.personal_info.phone}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    phone: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="+1 (555) 123-4567"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Location</label>
                                    <input
                                        type="text"
                                        value={resume.personal_info.location}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    location: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="San Francisco, CA"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>LinkedIn</label>
                                    <input
                                        type="url"
                                        value={resume.personal_info.linkedin}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    linkedin: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="linkedin.com/in/johndoe"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Website</label>
                                    <input
                                        type="url"
                                        value={resume.personal_info.website}
                                        onChange={(e) =>
                                            setResume((prev) => ({
                                                ...prev,
                                                personal_info: {
                                                    ...prev.personal_info,
                                                    website: e.target.value,
                                                },
                                            }))
                                        }
                                        placeholder="johndoe.com"
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Professional Summary */}
                        <section className="rounded-2xl border border-border bg-card/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-semibold gradient-text">
                                    Professional Summary
                                </h2>
                                <button
                                    onClick={() => handleAIGenerate("summary")}
                                    disabled={aiLoading}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50 pulse-glow"
                                >
                                    {aiLoading ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Sparkles className="w-3.5 h-3.5" />
                                    )}
                                    AI Generate
                                </button>
                            </div>
                            <textarea
                                value={resume.summary}
                                onChange={(e) =>
                                    setResume((prev) => ({ ...prev, summary: e.target.value }))
                                }
                                placeholder="A brief professional summary highlighting your key strengths and career objectives..."
                                rows={4}
                                className={`${inputClass} resize-none`}
                            />
                        </section>

                        {/* Work Experience */}
                        <section className="rounded-2xl border border-border bg-card/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-semibold gradient-text">
                                    Work Experience
                                </h2>
                                <button
                                    onClick={addExperience}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add
                                </button>
                            </div>

                            <div className="space-y-6">
                                {resume.experience.map((exp, index) => (
                                    <div
                                        key={index}
                                        className="relative p-4 rounded-xl border border-border/50 bg-muted/20"
                                    >
                                        <button
                                            onClick={() => removeExperience(index)}
                                            className="absolute top-3 right-3 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                            <div>
                                                <label className={labelClass}>Company</label>
                                                <input
                                                    type="text"
                                                    value={exp.company}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience];
                                                        newExp[index].company = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            experience: newExp,
                                                        }));
                                                    }}
                                                    placeholder="Google"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Position</label>
                                                <input
                                                    type="text"
                                                    value={exp.position}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience];
                                                        newExp[index].position = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            experience: newExp,
                                                        }));
                                                    }}
                                                    placeholder="Software Engineer"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Start Date</label>
                                                <input
                                                    type="text"
                                                    value={exp.start_date}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience];
                                                        newExp[index].start_date = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            experience: newExp,
                                                        }));
                                                    }}
                                                    placeholder="Jan 2022"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>End Date</label>
                                                <input
                                                    type="text"
                                                    value={exp.end_date}
                                                    onChange={(e) => {
                                                        const newExp = [...resume.experience];
                                                        newExp[index].end_date = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            experience: newExp,
                                                        }));
                                                    }}
                                                    placeholder="Present"
                                                    className={inputClass}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className={labelClass}>Description</label>
                                                <button
                                                    onClick={() =>
                                                        handleAIGenerate("experience_description", index)
                                                    }
                                                    disabled={aiLoading}
                                                    className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors disabled:opacity-50"
                                                >
                                                    <Sparkles className="w-3 h-3" />
                                                    AI Improve
                                                </button>
                                            </div>
                                            <textarea
                                                value={exp.description}
                                                onChange={(e) => {
                                                    const newExp = [...resume.experience];
                                                    newExp[index].description = e.target.value;
                                                    setResume((prev) => ({
                                                        ...prev,
                                                        experience: newExp,
                                                    }));
                                                }}
                                                placeholder="Describe your key achievements and responsibilities..."
                                                rows={3}
                                                className={`${inputClass} resize-none`}
                                            />
                                        </div>
                                    </div>
                                ))}

                                {resume.experience.length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No experience added yet. Click &quot;Add&quot; to get started.
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Education */}
                        <section className="rounded-2xl border border-border bg-card/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-semibold gradient-text">
                                    Education
                                </h2>
                                <button
                                    onClick={addEducation}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add
                                </button>
                            </div>

                            <div className="space-y-4">
                                {resume.education.map((edu, index) => (
                                    <div
                                        key={index}
                                        className="relative p-4 rounded-xl border border-border/50 bg-muted/20"
                                    >
                                        <button
                                            onClick={() => removeEducation(index)}
                                            className="absolute top-3 right-3 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                                <label className={labelClass}>Institution</label>
                                                <input
                                                    type="text"
                                                    value={edu.institution}
                                                    onChange={(e) => {
                                                        const newEdu = [...resume.education];
                                                        newEdu[index].institution = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            education: newEdu,
                                                        }));
                                                    }}
                                                    placeholder="Stanford University"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Degree</label>
                                                <input
                                                    type="text"
                                                    value={edu.degree}
                                                    onChange={(e) => {
                                                        const newEdu = [...resume.education];
                                                        newEdu[index].degree = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            education: newEdu,
                                                        }));
                                                    }}
                                                    placeholder="Bachelor of Science"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Field of Study</label>
                                                <input
                                                    type="text"
                                                    value={edu.field}
                                                    onChange={(e) => {
                                                        const newEdu = [...resume.education];
                                                        newEdu[index].field = e.target.value;
                                                        setResume((prev) => ({
                                                            ...prev,
                                                            education: newEdu,
                                                        }));
                                                    }}
                                                    placeholder="Computer Science"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="flex gap-3">
                                                <div className="flex-1">
                                                    <label className={labelClass}>Start Date</label>
                                                    <input
                                                        type="text"
                                                        value={edu.start_date}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education];
                                                            newEdu[index].start_date = e.target.value;
                                                            setResume((prev) => ({
                                                                ...prev,
                                                                education: newEdu,
                                                            }));
                                                        }}
                                                        placeholder="2018"
                                                        className={inputClass}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className={labelClass}>End Date</label>
                                                    <input
                                                        type="text"
                                                        value={edu.end_date}
                                                        onChange={(e) => {
                                                            const newEdu = [...resume.education];
                                                            newEdu[index].end_date = e.target.value;
                                                            setResume((prev) => ({
                                                                ...prev,
                                                                education: newEdu,
                                                            }));
                                                        }}
                                                        placeholder="2022"
                                                        className={inputClass}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {resume.education.length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No education added yet. Click &quot;Add&quot; to get started.
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* Skills */}
                        <section className="rounded-2xl border border-border bg-card/50 p-6">
                            <h2 className="text-base font-semibold mb-4 gradient-text">
                                Skills
                            </h2>

                            <div className="flex gap-2 mb-4">
                                <input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && addSkill()}
                                    placeholder="Type a skill and press Enter"
                                    className={`${inputClass} flex-1`}
                                />
                                <button
                                    onClick={addSkill}
                                    className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    Add
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {resume.skills.map((skill, index) => (
                                    <span
                                        key={index}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary/10 text-primary rounded-lg border border-primary/20"
                                    >
                                        {skill}
                                        <button
                                            onClick={() => removeSkill(index)}
                                            className="hover:text-destructive transition-colors"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                                {resume.skills.length === 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        No skills added yet.
                                    </p>
                                )}
                            </div>
                        </section>
                    </motion.div>
                ) : (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.2 }}
                    >
                        <ResumePreview resume={resume} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
