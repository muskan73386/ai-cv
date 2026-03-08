export interface ResumeData {
    id?: string;
    user_id?: string;
    title: string;
    personal_info: {
        full_name: string;
        email: string;
        phone: string;
        location: string;
        linkedin: string;
        website: string;
    };
    summary: string;
    experience: {
        company: string;
        position: string;
        start_date: string;
        end_date: string;
        description: string;
    }[];
    education: {
        institution: string;
        degree: string;
        field: string;
        start_date: string;
        end_date: string;
    }[];
    skills: string[];
    created_at?: string;
    updated_at?: string;
}

export const emptyResume: ResumeData = {
    title: "Untitled Resume",
    personal_info: {
        full_name: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        website: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
};
