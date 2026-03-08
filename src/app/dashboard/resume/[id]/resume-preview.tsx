import { ResumeData } from "@/lib/types";
import { Mail, Phone, MapPin, Linkedin, Globe } from "lucide-react";

interface ResumePreviewProps {
    resume: ResumeData;
}

export default function ResumePreview({ resume }: ResumePreviewProps) {
    const { personal_info, summary, experience, education, skills } = resume;

    return (
        <div className="max-w-[800px] mx-auto">
            <div className="resume-preview rounded-xl shadow-2xl p-10 min-h-[1000px]">
                {/* Header / Personal Info */}
                <div className="text-center border-b-2 border-gray-200 pb-4 mb-4">
                    <h1 className="!text-3xl !font-bold !text-gray-900">
                        {personal_info.full_name || "Your Name"}
                    </h1>

                    <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-gray-600 text-xs">
                        {personal_info.email && (
                            <span className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {personal_info.email}
                            </span>
                        )}
                        {personal_info.phone && (
                            <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {personal_info.phone}
                            </span>
                        )}
                        {personal_info.location && (
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {personal_info.location}
                            </span>
                        )}
                        {personal_info.linkedin && (
                            <span className="flex items-center gap-1">
                                <Linkedin className="w-3 h-3" />
                                {personal_info.linkedin}
                            </span>
                        )}
                        {personal_info.website && (
                            <span className="flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                {personal_info.website}
                            </span>
                        )}
                    </div>
                </div>

                {/* Professional Summary */}
                {summary && (
                    <div className="mb-4">
                        <h2>Professional Summary</h2>
                        <p>{summary}</p>
                    </div>
                )}

                {/* Work Experience */}
                {experience.length > 0 && (
                    <div className="mb-4">
                        <h2>Work Experience</h2>
                        <div className="space-y-3">
                            {experience.map((exp, index) => (
                                <div key={index}>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3>
                                                {exp.position || "Position"} — {exp.company || "Company"}
                                            </h3>
                                        </div>
                                        <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                                            {exp.start_date} — {exp.end_date || "Present"}
                                        </span>
                                    </div>
                                    {exp.description && (
                                        <p className="mt-1 whitespace-pre-line">{exp.description}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Education */}
                {education.length > 0 && (
                    <div className="mb-4">
                        <h2>Education</h2>
                        <div className="space-y-3">
                            {education.map((edu, index) => (
                                <div key={index}>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3>{edu.institution || "Institution"}</h3>
                                            <p>
                                                {edu.degree}
                                                {edu.field ? ` in ${edu.field}` : ""}
                                            </p>
                                        </div>
                                        <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                                            {edu.start_date} — {edu.end_date}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                    <div>
                        <h2>Skills</h2>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {skills.map((skill, index) => (
                                <span
                                    key={index}
                                    className="px-2.5 py-1 text-xs bg-gray-100 text-gray-700 rounded-md border border-gray-200"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Placeholder if everything empty */}
                {!summary &&
                    experience.length === 0 &&
                    education.length === 0 &&
                    skills.length === 0 && (
                        <div className="text-center py-20 text-gray-400">
                            <p className="text-base">Start filling in your details to see your resume here.</p>
                        </div>
                    )}
            </div>
        </div>
    );
}
